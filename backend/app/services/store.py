from copy import deepcopy
from datetime import datetime
import json
from pathlib import Path
import random
from typing import Optional

from app.core.config import settings
from app.core.security import hash_password

SEED_PATH = Path(__file__).resolve().parents[1] / "data" / "seed_catalog.json"
ORDER_STATUS_FLOW = [
    "Order Placed",
    "Handcrafting in Studio",
    "In Transit",
    "Delivered",
]
FREE_SHIPPING_THRESHOLD = 1499
STANDARD_SHIPPING_FEE = 99


class InMemoryStore:
    """
    Phase 3 repository loaded from `seed_catalog.json`.
    In Phase 4, these methods will query PostgreSQL via SQLAlchemy.
    """

    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        raw = json.loads(SEED_PATH.read_text(encoding="utf-8"))
        self.categories: list[dict] = deepcopy(raw["categories"])
        self.products: list[dict] = deepcopy(raw["products"])
        self.orders: list[dict] = deepcopy(raw["orders"])
        self.reviews: list[dict] = [
            {**r, "productId": "bc-001"} for r in deepcopy(raw["reviews"])
        ]

        default_pw_hash = hash_password("Customer@123")
        self.users: dict[str, dict] = {}
        for cust in raw["customers"]:
            email = cust["email"].lower()
            self.users[email] = {
                **cust,
                "email": email,
                "password_hash": default_pw_hash,
            }

        admin_email = settings.admin_email.lower()
        self.users[admin_email] = {
            "id": "admin-1",
            "name": "Sidhi (Atelier Admin)",
            "email": admin_email,
            "role": "admin",
            "city": "Bengaluru",
            "address": "18 Linden Courtyard, Artisan Quarter",
            "ordersCount": 0,
            "totalSpent": 0,
            "joinedAt": "2026-07-01",
            "password_hash": hash_password(settings.admin_password),
        }

    def list_categories(self) -> list[dict]:
        enriched = []
        for cat in self.categories:
            count = sum(1 for p in self.products if p["category"] == cat["slug"])
            enriched.append({**cat, "itemCount": count or cat.get("itemCount", 0)})
        return enriched

    def get_product_by_slug(self, slug: str) -> Optional[dict]:
        return next((p for p in self.products if p["slug"] == slug), None)

    def get_product_by_id(self, product_id: str) -> Optional[dict]:
        return next((p for p in self.products if p["id"] == product_id), None)

    def list_reviews_for_product(self, product_id: str) -> list[dict]:
        return [r for r in self.reviews if r["productId"] == product_id]


store = InMemoryStore()
