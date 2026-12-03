# Phase 3 — Aakaar Python FastAPI Backend & REST APIs

## Endpoint Overview
Interactive Swagger UI is automatically served at `http://localhost:8000/docs`.

### System
- `GET /api/health` — API readiness & environment metadata

### Catalog & Reviews
- `GET /api/categories` — List all 6 categories with live product counts
- `GET /api/products` — Filter by `category`, `q`, `featured`, and `sort` (`featured`, `popular`, `price-asc`, `price-desc`)
- `GET /api/products/{slug}` — Fetch full product detail
- `GET /api/products/{product_id}/reviews` — Fetch reviews for a product
- `POST /api/products/{product_id}/reviews` — Publish review & recalculate rating

### Authentication (JWT + PBKDF2-SHA256)
- `POST /api/auth/register` — Register customer & return JWT Bearer token
- `POST /api/auth/login` — Authenticate customer or admin & return JWT Bearer token
- `GET /api/auth/me` — Fetch current profile (requires Bearer token)
- `PATCH /api/auth/me` — Update current profile (requires Bearer token)

### Orders & Tracking
- `POST /api/orders` — Create order with server-side INR calculation (`₹1,499` free shipping threshold, `₹99` standard) & stock deduction
- `GET /api/orders/my` — List orders belonging to the authenticated customer
- `GET /api/orders/track/{reference}` — Public tracking by Order ID (`BC-2026-...`) or Tracking Code (`TRK-...`)

### Admin Studio (`role == "admin"` required)
- `GET /api/admin/overview` — Sales KPIs, low-stock count, category revenue breakdown, recent orders
- `POST /api/admin/products` — Add product
- `PATCH /api/admin/products/{product_id}` — Edit price, stock, name, badge, or featured flag
- `DELETE /api/admin/products/{product_id}` — Delete product
- `POST /api/admin/categories` — Create category
- `GET /api/admin/orders` — List all orders
- `PATCH /api/admin/orders/{order_id}/status` — Update fulfillment stage
- `GET /api/admin/customers` — List customer summaries (excluding password hashes)
