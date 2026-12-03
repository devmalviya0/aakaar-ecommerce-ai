import json
from pathlib import Path
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.catalog import Category, Product, Review
from app.models.order import Order, OrderItem
from app.models.user import User

SEED_PATH = Path(__file__).resolve().parents[1] / "data" / "seed_catalog.json"


def seed_database(db: Session) -> None:
    """
    Idempotently seed categories, all 46 products, sample users/admin,
    initial orders, and testimonials when tables are empty.
    """
    if db.query(Category).first() is not None:
        return

    raw = json.loads(SEED_PATH.read_text(encoding="utf-8"))

    for cat in raw["categories"]:
        db.add(
            Category(
                id=cat["id"],
                name=cat["name"],
                slug=cat["slug"],
                tagline=cat["tagline"],
                description=cat.get("description", ""),
                image=cat["image"],
            )
        )
    db.flush()

    for prod in raw["products"]:
        db.add(
            Product(
                id=prod["id"],
                slug=prod["slug"],
                name=prod["name"],
                category_slug=prod["category"],
                category_label=prod["categoryLabel"],
                price=prod["price"],
                compare_at_price=prod.get("compareAtPrice"),
                rating=prod["rating"],
                review_count=prod["reviewCount"],
                is_featured=prod["isFeatured"],
                is_best_seller=prod["isBestSeller"],
                badge=prod.get("badge"),
                stock=prod["stock"],
                craft_time=prod["craftTime"],
                dimensions=prod["dimensions"],
                short_description=prod["shortDescription"],
                description=prod["description"],
                image=prod["image"],
                gallery=prod["gallery"],
                variants=prod["variants"],
                colors=prod["colors"],
                care_notes=prod["careNotes"],
            )
        )
    db.flush()

    default_pw = hash_password("Customer@123")
    users_by_email: dict[str, User] = {}
    for cust in raw["customers"]:
        email = cust["email"].lower()
        user = User(
            id=cust["id"],
            name=cust["name"],
            email=email,
            password_hash=default_pw,
            role="customer",
            city=cust.get("city", ""),
            address=cust.get("address", ""),
            orders_count=cust.get("ordersCount", 0),
            total_spent=cust.get("totalSpent", 0),
            joined_at=cust.get("joinedAt", ""),
        )
        db.add(user)
        users_by_email[email] = user

    admin_email = settings.admin_email.lower()
    if admin_email not in users_by_email:
        db.add(
            User(
                id="admin-1",
                name="Sidhi (Atelier Admin)",
                email=admin_email,
                password_hash=hash_password(settings.admin_password),
                role="admin",
                city="Bengaluru",
                address="18 Linden Courtyard, Artisan Quarter",
                orders_count=0,
                total_spent=0,
                joined_at="2026-07-01",
            )
        )
    db.flush()

    for rev in raw["reviews"]:
        db.add(
            Review(
                id=rev["id"],
                product_id="bc-001",
                author=rev["author"],
                location=rev["location"],
                product_name=rev["product"],
                rating=rev["rating"],
                quote=rev["quote"],
            )
        )

    for ord_data in raw["orders"]:
        cust_email = ord_data["customerEmail"].lower()
        linked_user = users_by_email.get(cust_email)
        order = Order(
            id=ord_data["id"],
            user_id=linked_user.id if linked_user else None,
            customer_name=ord_data["customerName"],
            customer_email=cust_email,
            shipping_address=ord_data["shippingAddress"],
            gift_note=ord_data.get("giftNote", ""),
            date_label=ord_data["date"],
            status=ord_data["status"],
            step_index=ord_data["stepIndex"],
            total=ord_data["total"],
            estimated_delivery=ord_data["estimatedDelivery"],
            carrier=ord_data["carrier"],
            tracking_code=ord_data["trackingCode"],
        )
        db.add(order)
        db.flush()
        for item in ord_data["items"]:
            db.add(
                OrderItem(
                    order_id=order.id,
                    product_id=item.get("productId"),
                    product_name=item["name"],
                    variant_label=item["variant"],
                    quantity=item["quantity"],
                    unit_price=item["price"],
                    image=item["image"],
                )
            )

    db.commit()
