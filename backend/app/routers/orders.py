from datetime import datetime
import random
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import get_current_user
from app.schemas.order import OrderCreate, OrderOut
from app.services.store import (
    FREE_SHIPPING_THRESHOLD,
    ORDER_STATUS_FLOW,
    STANDARD_SHIPPING_FEE,
    store,
)

router = APIRouter(prefix="/api/orders", tags=["Orders & Tracking"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate):
    """
    Create a customer order with server-side price calculation and stock deduction.
    Never accepts raw payment card details.
    """
    resolved_items: list[dict] = []
    subtotal = 0

    for item_in in payload.items:
        product = store.get_product_by_id(item_in.productId)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product '{item_in.productId}' not found.",
            )
        if product["stock"] < item_in.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product['name']}' (available: {product['stock']}).",
            )

        variant = next(
            (v for v in product["variants"] if v["label"] == item_in.variantLabel),
            product["variants"][0],
        )
        unit_price = product["price"] + variant.get("priceDelta", 0)
        subtotal += unit_price * item_in.quantity
        resolved_items.append(
            {
                "productId": product["id"],
                "name": product["name"],
                "variant": variant["label"],
                "quantity": item_in.quantity,
                "price": unit_price,
                "image": product["image"],
            }
        )

    # Deduct inventory only after all items pass validation
    for item_in in payload.items:
        product = store.get_product_by_id(item_in.productId)
        product["stock"] -= item_in.quantity

    shipping = 0 if subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE
    total = subtotal + shipping
    order_id = f"BC-2026-{random.randint(1200, 9899)}"
    tracking_code = f"TRK-{random.randint(1000, 9999)}-AKR"

    order = {
        "id": order_id,
        "customerName": payload.fullName.strip(),
        "customerEmail": payload.email.strip().lower(),
        "shippingAddress": f"{payload.address.strip()}, {payload.city.strip()} {payload.postalCode.strip()}",
        "giftNote": payload.giftNote.strip(),
        "date": datetime.utcnow().strftime("%b %d, %Y"),
        "status": ORDER_STATUS_FLOW[0],
        "stepIndex": 0,
        "total": total,
        "estimatedDelivery": "7–9 business days",
        "carrier": "Aakaar Priority Studio Courier",
        "trackingCode": tracking_code,
        "items": resolved_items,
    }
    store.orders.insert(0, order)

    cust = store.users.get(order["customerEmail"])
    if cust:
        cust["ordersCount"] = cust.get("ordersCount", 0) + 1
        cust["totalSpent"] = cust.get("totalSpent", 0) + total

    return order


@router.get("/my", response_model=list[OrderOut])
def list_my_orders(current_user: dict = Depends(get_current_user)):
    """Return order history belonging to the authenticated user."""
    email = current_user["sub"].lower()
    return [o for o in store.orders if o.get("customerEmail", "").lower() == email]


@router.get("/track/{reference}", response_model=OrderOut)
def track_order(reference: str):
    """Look up an order's fulfillment status by order ID or tracking code."""
    ref = reference.strip().lower()
    order = next(
        (
            o
            for o in store.orders
            if o["id"].lower() == ref or o["trackingCode"].lower() == ref
        ),
        None,
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No order found matching '{reference}'.",
        )
    return order
