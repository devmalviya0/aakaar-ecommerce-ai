from datetime import datetime, timezone
import re
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, selectinload

from app.core.security import require_admin
from app.db.session import get_db
from app.models.catalog import Category, Product
from app.models.order import Order
from app.models.user import User
from app.schemas.catalog import CategoryCreate, CategoryOut, ProductCreate, ProductOut, ProductUpdate
from app.schemas.order import OrderOut, OrderStatusUpdate
from app.services.store import ORDER_STATUS_FLOW

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Studio"],
    dependencies=[Depends(require_admin)],
)


def _slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


@router.get("/overview")
def admin_overview(db: Session = Depends(get_db)):
    """Return live SQL KPIs, low-stock alerts, and category revenue breakdown."""
    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
        .all()
    )
    products = db.query(Product).all()
    categories = db.query(Category).all()
    total_customers = db.query(User).filter(User.role == "customer").count()

    total_sales = sum(o.total for o in orders)
    low_stock_count = sum(1 for p in products if p.stock <= 8)

    product_cat_map = {p.id: p.category_slug for p in products}
    cat_rev_map = {c.slug: 0 for c in categories}
    for order in orders:
        for item in order.items:
            cat_slug = product_cat_map.get(item.product_id)
            if cat_slug in cat_rev_map:
                cat_rev_map[cat_slug] += item.unit_price * item.quantity

    category_revenue = [
        {"name": c.name, "slug": c.slug, "revenue": cat_rev_map.get(c.slug, 0)}
        for c in categories
    ]

    return {
        "totalSales": total_sales,
        "totalOrders": len(orders),
        "totalCustomers": total_customers,
        "totalProducts": len(products),
        "lowStockCount": low_stock_count,
        "categoryRevenue": category_revenue,
        "recentOrders": [o.to_dict() for o in orders[:5]],
    }


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    """Create a new handmade floral product in PostgreSQL (Admin only)."""
    cat = db.query(Category).filter(Category.slug == payload.category).first()
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown category '{payload.category}'.",
        )

    suffix = int(datetime.now(timezone.utc).timestamp() * 1000) % 100000
    new_id = f"bc-{suffix}"
    slug = f"{_slugify(payload.name)}-{new_id}"

    created = Product(
        id=new_id,
        slug=slug,
        name=payload.name.strip(),
        category_slug=cat.slug,
        category_label=cat.name,
        price=payload.price,
        compare_at_price=payload.compareAtPrice,
        rating=5.0,
        review_count=0,
        is_featured=payload.isFeatured,
        is_best_seller=False,
        badge=payload.badge,
        stock=payload.stock,
        craft_time=payload.craftTime,
        dimensions=payload.dimensions,
        short_description=payload.shortDescription.strip(),
        description=(payload.description or payload.shortDescription).strip(),
        image=payload.image,
        gallery=[payload.image],
        variants=[{"id": "v1", "label": "Standard Arrangement", "priceDelta": 0}],
        colors=["Blush & Ivory", "Soft Sage"],
        care_notes=["Dust gently with a soft dry brush; keep away from water."],
    )
    db.add(created)
    db.commit()
    db.refresh(created)
    return created.to_dict()


@router.patch("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: str, payload: ProductUpdate, db: Session = Depends(get_db)
):
    """Update product price, stock, name, or featured status (Admin only)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    field_map = {
        "name": "name",
        "price": "price",
        "stock": "stock",
        "isFeatured": "is_featured",
        "shortDescription": "short_description",
        "badge": "badge",
    }
    for schema_field, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, field_map[schema_field], value)

    db.commit()
    db.refresh(product)
    return product.to_dict()


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(product_id: str, db: Session = Depends(get_db)):
    """Remove a product from the catalog (Admin only)."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    db.delete(product)
    db.commit()


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    """Add a new product category (Admin only)."""
    slug = _slugify(payload.name)
    if db.query(Category).filter(Category.slug == slug).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )

    created = Category(
        id=slug,
        name=payload.name.strip(),
        slug=slug,
        tagline=payload.tagline.strip(),
        description=(payload.description or payload.tagline).strip(),
        image=payload.image,
    )
    db.add(created)
    db.commit()
    db.refresh(created)
    return created.to_dict(item_count=0)


@router.get("/orders", response_model=list[OrderOut])
def admin_list_orders(
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    """List customer orders across the store with pagination (Admin only)."""
    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return [o.to_dict() for o in orders]


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(
    order_id: str, payload: OrderStatusUpdate, db: Session = Depends(get_db)
):
    """Advance or update an order's fulfillment status (Admin only)."""
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order.status = payload.status
    order.step_index = ORDER_STATUS_FLOW.index(payload.status)
    if payload.status == "Delivered":
        order.estimated_delivery = "Delivered"

    db.commit()
    db.refresh(order)
    return order.to_dict()


@router.get("/customers")
def admin_list_customers(db: Session = Depends(get_db)):
    """Return customer profiles without password hashes (Admin only)."""
    customers = db.query(User).filter(User.role == "customer").all()
    return [c.to_admin_dict() for c in customers]
