from datetime import datetime, timezone
import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.catalog import Product
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.order import OrderCreate, OrderOut
from app.services.store import (
    FREE_SHIPPING_THRESHOLD,
    ORDER_STATUS_FLOW,
    STANDARD_SHIPPING_FEE,
)

router = APIRouter(prefix="/api/orders", tags=["Orders & Tracking"])


@router.get("/payment-config")
def get_payment_config():
    """
    Expose non-secret payment gateway readiness to checkout UI.
    Raw card details are never collected or stored by Aakaar.
    """
    has_razorpay = bool(settings.razorpay_key_id.strip())
    has_stripe = bool(settings.stripe_publishable_key.strip())
    configured = has_razorpay or has_stripe
    return {
        "configured": configured,
        "mode": "hosted_gateway" if configured else "safe_demo",
        "provider": "razorpay" if has_razorpay else ("stripe" if has_stripe else settings.payment_provider),
        "supportedMethods": [
            {"id": "upi", "label": "UPI / QR Payment (Hosted Gateway)"},
            {"id": "card_gateway", "label": "Card via Hosted Checkout (Tokenized)"},
            {"id": "cod", "label": "Cash on Delivery (Studio Verified)"},
        ],
    }


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    """
    Create a customer order in a database transaction with server-side price
    calculation and atomic inventory deduction.
    """
    resolved_items: list[dict] = []
    subtotal = 0

    for item_in in payload.items:
        product = db.query(Product).filter(Product.id == item_in.productId).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product '{item_in.productId}' not found.",
            )
        if product.stock < item_in.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}' (available: {product.stock}).",
            )

        variant = next(
            (v for v in product.variants if v["label"] == item_in.variantLabel),
            product.variants[0],
        )
        unit_price = product.price + variant.get("priceDelta", 0)
        subtotal += unit_price * item_in.quantity
        resolved_items.append(
            {
                "product": product,
                "variant_label": variant["label"],
                "quantity": item_in.quantity,
                "unit_price": unit_price,
            }
        )

    for entry in resolved_items:
        entry["product"].stock -= entry["quantity"]

    shipping = 0 if subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE
    total = subtotal + shipping
    order_id = f"BC-2026-{random.randint(1200, 9899)}"
    tracking_code = f"TRK-{random.randint(1000, 9999)}-AKR"
    clean_email = payload.email.strip().lower()
    linked_user = db.query(User).filter(User.email == clean_email).first()

    order = Order(
        id=order_id,
        user_id=linked_user.id if linked_user else None,
        customer_name=payload.fullName.strip(),
        customer_email=clean_email,
        shipping_address=f"{payload.address.strip()}, {payload.city.strip()} {payload.postalCode.strip()}",
        gift_note=payload.giftNote.strip(),
        date_label=datetime.now(timezone.utc).strftime("%b %d, %Y"),
        status=ORDER_STATUS_FLOW[0],
        step_index=0,
        total=total,
        estimated_delivery="7–9 business days",
        carrier="Aakaar Priority Studio Courier",
        tracking_code=tracking_code,
    )
    db.add(order)
    db.flush()

    for entry in resolved_items:
        prod = entry["product"]
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=prod.id,
                product_name=prod.name,
                variant_label=entry["variant_label"],
                quantity=entry["quantity"],
                unit_price=entry["unit_price"],
                image=prod.image,
            )
        )

    if linked_user:
        linked_user.orders_count += 1
        linked_user.total_spent += total

    db.commit()
    saved = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order.id)
        .first()
    )
    return saved.to_dict()


@router.get("/my", response_model=list[OrderOut])
def list_my_orders(
    current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Return order history belonging to the authenticated user."""
    email = current_user["sub"].lower()
    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.customer_email == email)
        .order_by(Order.created_at.desc())
        .all()
    )
    return [o.to_dict() for o in orders]


@router.get("/track/{reference}", response_model=OrderOut)
def track_order(reference: str, db: Session = Depends(get_db)):
    """Look up an order's fulfillment status by order ID or tracking code."""
    ref = reference.strip()
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(
            (Order.id.ilike(ref)) | (Order.tracking_code.ilike(ref))
        )
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No order found matching '{reference}'.",
        )
    return order.to_dict()
