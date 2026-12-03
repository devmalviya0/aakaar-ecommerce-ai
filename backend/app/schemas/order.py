from typing import Literal, Optional
from pydantic import BaseModel, Field


OrderStatusType = Literal[
    "Order Placed",
    "Handcrafting in Studio",
    "In Transit",
    "Delivered",
]


class OrderItemInput(BaseModel):
    productId: str
    variantLabel: str = "Standard"
    quantity: int = Field(..., ge=1, le=20)


class OrderCreate(BaseModel):
    fullName: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=150)
    address: str = Field(..., min_length=5, max_length=250)
    city: str = Field(..., min_length=2, max_length=80)
    postalCode: str = Field(..., min_length=4, max_length=12)
    giftNote: str = Field(default="", max_length=400)
    paymentMethod: Literal["upi", "card_gateway", "cod"] = "upi"
    items: list[OrderItemInput] = Field(..., min_length=1)


class OrderItemOut(BaseModel):
    productId: str
    name: str
    variant: str
    quantity: int
    price: int
    image: str


class OrderOut(BaseModel):
    id: str
    customerName: str
    customerEmail: str
    shippingAddress: str
    giftNote: str = ""
    date: str
    status: str
    stepIndex: int
    total: int
    estimatedDelivery: str
    carrier: str
    trackingCode: str
    items: list[OrderItemOut]


class OrderStatusUpdate(BaseModel):
    status: OrderStatusType
