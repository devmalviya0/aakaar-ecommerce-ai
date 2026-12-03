from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.db.base import Base
from app.db.seed import seed_database
from app.db.session import get_db
import app.models  # noqa: F401
from app.main import app as fastapi_app

TEST_DB_PATH = "sqlite:///./test_aakaar.db"
test_engine = create_engine(TEST_DB_PATH, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(bind=test_engine, autocommit=False, autoflush=False)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


fastapi_app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_test_database():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)


client = TestClient(fastapi_app)


def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"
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

    searched = client.get("/api/products", params={"q": "Lotus"})
    assert searched.status_code == 200
    assert len(searched.json()) >= 2


def test_product_detail_and_review_persistence():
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

    recent_reviews = client.get("/api/reviews")
    assert recent_reviews.status_code == 200
    assert len(recent_reviews.json()) >= 1


def test_payment_config_endpoint():
    res = client.get("/api/orders/payment-config")
    assert res.status_code == 200
    body = res.json()
    assert body["mode"] in ("safe_demo", "hosted_gateway")
    assert len(body["supportedMethods"]) == 3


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

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {cust_token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "neha@example.com"

    # Customer must be blocked from Admin routes (403 Forbidden)
    blocked = client.get(
        "/api/admin/overview",
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert blocked.status_code == 403

    # Unauthenticated access must return 401 Unauthorized
    unauth = client.get("/api/admin/overview")
    assert unauth.status_code == 401


def test_admin_crud_and_transactional_order_flow():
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

    # Edit product price as Admin
    edited = client.patch(
        f"/api/admin/products/{new_prod['id']}",
        headers=admin_headers,
        json={"price": 950},
    )
    assert edited.status_code == 200
    assert edited.json()["price"] == 950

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
    assert order["total"] == 950 * 2  # >= 1499 so free shipping applies

    # Verify stock deducted in DB (5 -> 3)
    refreshed = client.get(f"/api/products/{new_prod['slug']}").json()
    assert refreshed["stock"] == 3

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


def test_phase6_analytics_endpoints_and_csv_export():
    # Unauthenticated request must be blocked
    assert client.get("/api/admin/analytics/summary").status_code == 401

    admin_login = client.post(
        "/api/auth/login",
        json={
            "email": settings.admin_email,
            "password": settings.admin_password,
        },
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    summary_res = client.get("/api/admin/analytics/summary", headers=admin_headers)
    assert summary_res.status_code == 200
    summary = summary_res.json()
    assert summary["pipelineEngine"] == "Pandas + NumPy + SQLAlchemy"
    assert summary["kpis"]["totalOrders"] >= 3
    assert summary["kpis"]["totalRevenue"] > 0
    assert len(summary["categoryBreakdown"]) == 6
    assert len(summary["priceDistribution"]) == 4
    assert len(summary["rfmCustomers"]) >= 4

    charts_res = client.get("/api/admin/analytics/charts", headers=admin_headers)
    assert charts_res.status_code == 200
    charts_payload = charts_res.json()
    assert charts_payload["charts"]["categoryRevenuePng"].startswith("data:image/png;base64,")
    assert charts_payload["charts"]["inventoryDistributionPng"].startswith("data:image/png;base64,")
    assert len(charts_payload["charts"]["categoryRevenuePlotly"]["data"]) == 1

    csv_orders = client.get("/api/admin/analytics/export/orders", headers=admin_headers)
    assert csv_orders.status_code == 200
    assert "text/csv" in csv_orders.headers["content-type"]
    assert "customerName" in csv_orders.text

    invalid_csv = client.get("/api/admin/analytics/export/unknown", headers=admin_headers)
    assert invalid_csv.status_code == 400


def test_phase7_ml_endpoints_and_recommendations():
    # Public TF-IDF product recommendation endpoint
    rec_res = client.get("/api/products/blush-lily-plush-kitty-bouquet/recommendations", params={"limit": 3})
    assert rec_res.status_code == 200
    rec_body = rec_res.json()
    assert len(rec_body["recommendations"]) == 3
    assert rec_body["recommendations"][0]["product"]["id"] != "bc-001"
    assert rec_body["recommendations"][0]["similarityScore"] >= 0

    # Admin ML routes must block unauthenticated access
    assert client.get("/api/admin/ml/overview").status_code == 401

    admin_login = client.post(
        "/api/auth/login",
        json={
            "email": settings.admin_email,
            "password": settings.admin_password,
        },
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    ml_res = client.get("/api/admin/ml/overview", headers=admin_headers)
    assert ml_res.status_code == 200
    ml_body = ml_res.json()
    assert ml_body["modelsReady"] == 4
    assert ml_body["segmentation"]["k"] >= 1
    assert ml_body["segmentation"]["chartPng"].startswith("data:image/png;base64,")
    assert len(ml_body["forecasting"]["forecast"]) == 4
    assert ml_body["forecasting"]["chartPng"].startswith("data:image/png;base64,")
    assert len(ml_body["inventoryIntelligence"]["recommendations"]) > 0


def test_phase8_security_headers_and_oversell_protection():
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["version"] == "1.0.0"
    assert health.headers.get("X-Content-Type-Options") == "nosniff"
    assert health.headers.get("X-Frame-Options") == "SAMEORIGIN"
    assert health.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert float(health.headers.get("X-Process-Time-Ms", "-1")) >= 0

    # Pydantic max-quantity guard (422) & DB stock oversell guard (400) leave stock intact
    before = client.get("/api/products/blush-lily-plush-kitty-bouquet").json()["stock"]
    excessive = client.post(
        "/api/orders",
        json={
            "fullName": "Test Buyer",
            "email": "testbuyer@example.com",
            "address": "10 MG Road",
            "city": "Bengaluru",
            "postalCode": "560001",
            "items": [{"productId": "bc-001", "quantity": 999}],
        },
    )
    assert excessive.status_code == 422

    oversell = client.post(
        "/api/orders",
        json={
            "fullName": "Test Buyer",
            "email": "testbuyer@example.com",
            "address": "10 MG Road",
            "city": "Bengaluru",
            "postalCode": "560001",
            "items": [{"productId": "bc-001", "quantity": before + 1}],
        },
    )
    assert oversell.status_code == 400
    after = client.get("/api/products/blush-lily-plush-kitty-bouquet").json()["stock"]
    assert after == before


def test_vercel_serverless_database_url_normalization():
    from app.core.config import normalize_database_url

    assert (
        normalize_database_url("postgres://user:pass@ep-cool-host.neon.tech/neondb?sslmode=require")
        == "postgresql+psycopg://user:pass@ep-cool-host.neon.tech/neondb?sslmode=require"
    )
    assert (
        normalize_database_url("postgresql://user:pass@db.supabase.co:5432/postgres")
        == "postgresql+psycopg://user:pass@db.supabase.co:5432/postgres"
    )
    assert (
        normalize_database_url("postgresql+psycopg://aakaar:pw@localhost:5432/aakaar_db")
        == "postgresql+psycopg://aakaar:pw@localhost:5432/aakaar_db"
    )
