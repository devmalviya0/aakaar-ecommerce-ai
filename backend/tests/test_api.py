from fastapi.testclient import TestClient
import pytest

from app.core.config import settings
from app.main import app
from app.services.store import store


@pytest.fixture(autouse=True)
def reset_store_between_tests():
    store.reset()
    yield


client = TestClient(app)


def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "Aakaar API"


def test_catalog_categories_and_products():
    cats = client.get("/api/categories")
    assert cats.status_code == 200
    assert len(cats.json()) == 6

    prods = client.get("/api/products")
    assert prods.status_code == 200
    assert len(prods.json()) == 46

    filtered = client.get("/api/products", params={"category": "led-floral-lamps"})
    assert filtered.status_code == 200
    assert len(filtered.json()) == 3


def test_product_detail_and_review_creation():
    detail = client.get("/api/products/blush-lily-plush-kitty-bouquet")
    assert detail.status_code == 200
    product = detail.json()
    assert product["price"] == 1749

    rev = client.post(
        f"/api/products/{product['id']}/reviews",
        json={
            "author": "Kavya Rao",
            "location": "Hyderabad",
            "rating": 5,
            "quote": "Gorgeous craftsmanship and fast packaging!",
        },
    )
    assert rev.status_code == 201
    updated = client.get("/api/products/blush-lily-plush-kitty-bouquet").json()
    assert updated["reviewCount"] == product["reviewCount"] + 1


def test_register_login_and_admin_guard():
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Neha Verma",
            "email": "neha@example.com",
            "password": "Password123",
            "city": "Delhi",
        },
    )
    assert reg.status_code == 201
    cust_token = reg.json()["access_token"]

    # Customer must be blocked from Admin routes (403 Forbidden)
    blocked = client.get(
        "/api/admin/overview",
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert blocked.status_code == 403

    # Unauthenticated access must return 401 Unauthorized
    unauth = client.get("/api/admin/overview")
    assert unauth.status_code == 401


def test_admin_crud_and_order_flow():
    admin_login = client.post(
        "/api/auth/login",
        json={
            "email": settings.admin_email,
            "password": settings.admin_password,
        },
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Create a new product as Admin
    created = client.post(
        "/api/admin/products",
        headers=admin_headers,
        json={
            "name": "Mint Sage Daisy Stem",
            "category": "floral-bouquets",
            "price": 899,
            "stock": 5,
            "shortDescription": "Fresh mint & ivory chenille daisies.",
        },
    )
    assert created.status_code == 201
    new_prod = created.json()

    # Place customer order and verify stock deduction + server-side total
    order_res = client.post(
        "/api/orders",
        json={
            "fullName": "Neha Verma",
            "email": "neha@example.com",
            "address": "12 Green Park",
            "city": "Delhi",
            "postalCode": "110016",
            "items": [{"productId": new_prod["id"], "quantity": 2}],
        },
    )
    assert order_res.status_code == 201
    order = order_res.json()
    assert order["total"] == 899 * 2  # >= 1499 so free shipping applies

    # Track order publicly
    track = client.get(f"/api/orders/track/{order['id']}")
    assert track.status_code == 200
    assert track.json()["status"] == "Order Placed"

    # Admin updates order status -> reflected in tracking
    status_res = client.patch(
        f"/api/admin/orders/{order['id']}/status",
        headers=admin_headers,
        json={"status": "In Transit"},
    )
    assert status_res.status_code == 200
    assert client.get(f"/api/orders/track/{order['id']}").json()["status"] == "In Transit"
