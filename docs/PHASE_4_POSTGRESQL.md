# Phase 4 — Aakaar PostgreSQL Database Integration

## Relational Schema & Foreign Keys
- `users` -> `orders` (`orders.user_id` FK -> `users.id`, `ON DELETE SET NULL`)
- `categories` -> `products` (`products.category_slug` FK -> `categories.slug`, `ON DELETE RESTRICT`)
- `products` -> `reviews` (`reviews.product_id` FK -> `products.id`, `ON DELETE CASCADE`)
- `orders` -> `order_items` (`order_items.order_id` FK -> `orders.id`, `ON DELETE CASCADE`)
- `products` -> `order_items` (`order_items.product_id` FK -> `products.id`, `ON DELETE SET NULL`)

## Starting PostgreSQL 16 (via Docker Compose)
1. Ensure **Docker Desktop** is open and running.
2. From the project root (`bloomcraft/`), start PostgreSQL:
   ```powershell
   docker compose up -d
   ```
3. Run Alembic migrations and seed all 46 products, 6 categories, sample orders, and admin account:
   ```powershell
   cd backend
   .venv\Scripts\activate
   alembic upgrade head
   python -m app.db.init_db
   ```
4. Verify `http://127.0.0.1:8000/api/health` returns `"database": "connected"`.
