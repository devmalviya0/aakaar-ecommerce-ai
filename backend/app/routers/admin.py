import re
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import require_admin
from app.schemas.catalog import CategoryCreate, CategoryOut, ProductCreate, ProductOut, ProductUpdate
from app.schemas.order import OrderOut, OrderStatusUpdate
from app.services.store import ORDER_STATUS_FLOW, store

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Studio"],
    dependencies=[Depends(require_admin)],
)


def _slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


@router.get("/overview")
def admin_overview():
    """Return KPIs, low-stock alerts, and category revenue breakdown."""
    total_sales = sum(o["total"] for o in store.orders)
    customers = [u for u in store.users.values() if u.get("role") == "customer"]
    low_stock = [p for p in store.products if p["stock"] <= 8]

    category_revenue = []
    for cat in store.categories:
        cat_ids = {p["id"] for p in store.products if p["category"] == cat["slug"]}
        rev = 0
        for order in store.orders:
            for item in order["items"]:
                if item["productId"] in cat_ids:
                    rev += item["price"] * item["quantity"]
        category_revenue.append({"name": cat["name"], "slug": cat["slug"], "revenue": rev})

    return {
        "totalSales": total_sales,
        "totalOrders": len(store.orders),
        "totalCustomers": len(customers),
        "totalProducts": len(store.products),
        "lowStockCount": len(low_stock),
        "categoryRevenue": category_revenue,
        "recentOrders": store.orders[:5],
    }


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(payload: ProductCreate):
    """Create a new handmade floral product (Admin only)."""
    cat = next((c for c in store.categories if c["slug"] == payload.category), None)
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown category '{payload.category}'.",
        )

    new_id = f"bc-{len(store.products) + 1:03d}"
    slug = f"{_slugify(payload.name)}-{new_id}"
    created = {
        "id": new_id,
        "slug": slug,
        "name": payload.name.strip(),
        "category": cat["slug"],
        "categoryLabel": cat["name"],
        "price": payload.price,
        "compareAtPrice": payload.compareAtPrice,
        "rating": 5.0,
        "reviewCount": 0,
        "isFeatured": payload.isFeatured,
        "isBestSeller": False,
        "badge": payload.badge,
        "stock": payload.stock,
        "craftTime": payload.craftTime,
        "dimensions": payload.dimensions,
        "shortDescription": payload.shortDescription.strip(),
        "description": (payload.description or payload.shortDescription).strip(),
        "image": payload.image,
        "gallery": [payload.image],
        "variants": [{"id": "v1", "label": "Standard Arrangement", "priceDelta": 0}],
        "colors": ["Blush & Ivory", "Soft Sage"],
        "careNotes": ["Dust gently with a soft dry brush; keep away from water."],
    }
    store.products.insert(0, created)
    return created


@router.patch("/products/{product_id}", response_model=ProductOut)
def admin_update_product(product_id: str, payload: ProductUpdate):
    """Update product price, stock, name, or featured status (Admin only)."""
    product = store.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        product[field] = value
    return product


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(product_id: str):
    """Remove a product from the catalog (Admin only)."""
    product = store.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    store.products = [p for p in store.products if p["id"] != product_id]


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(payload: CategoryCreate):
    """Add a new product category (Admin only)."""
    slug = _slugify(payload.name)
    if any(c["slug"] == slug for c in store.categories):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )
    created = {
        "id": slug,
        "name": payload.name.strip(),
        "slug": slug,
        "tagline": payload.tagline.strip(),
        "description": (payload.description or payload.tagline).strip(),
        "image": payload.image,
        "itemCount": 0,
    }
    store.categories.append(created)
    return created


@router.get("/orders", response_model=list[OrderOut])
def admin_list_orders():
    """List all customer orders across the store (Admin only)."""
    return store.orders


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(order_id: str, payload: OrderStatusUpdate):
    """Advance or update an order's fulfillment status (Admin only)."""
    order = next((o for o in store.orders if o["id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order["status"] = payload.status
    order["stepIndex"] = ORDER_STATUS_FLOW.index(payload.status)
    if payload.status == "Delivered":
        order["estimatedDelivery"] = "Delivered"
    return order


@router.get("/customers")
def admin_list_customers():
    """Return customer profiles without sensitive password hashes (Admin only)."""
    return [
        {k: v for k, v in u.items() if k != "password_hash"}
        for u in store.users.values()
        if u.get("role") == "customer"
    ]
