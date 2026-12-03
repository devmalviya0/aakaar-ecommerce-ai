# Phase 5 — Full-Stack E-Commerce Integration (`Aakaar by Sidhi`)

## Overview
Phase 5 connects the React + Vite frontend (`http://localhost:5173`) directly to the Python FastAPI backend (`http://127.0.0.1:8000`) backed by PostgreSQL (`aakaar_postgres` on port `5432`). All catalog reads, JWT authentication, profile updates, order creation, stock decrementing, live order tracking, product reviews, and admin CRUD operations now persist in PostgreSQL with graceful fallback handling.

## Key Changes

### Backend (`backend/app/`)
- **`core/config.py`**: Added configurable payment gateway settings (`payment_provider`, `razorpay_key_id`, `stripe_publishable_key`).
- **`routers/catalog.py`**: Added `GET /api/reviews` (`list_recent_reviews`) for storefront/recent review hydration.
- **`schemas/order.py`**: Added `paymentMethod` (`"upi" | "card_gateway" | "cod"`) to `OrderCreate`.
- **`routers/orders.py`**: Added `GET /api/orders/payment-config` (`get_payment_config`) reporting gateway readiness (`safe_demo` vs `hosted_gateway`) and supported methods without collecting raw card details.
- **`main.py`**: Updated API version to `0.5.0` and `/api/health` phase label to `"Phase 5 — Full-Stack E-Commerce Integration"`.
- **`tests/test_api.py`**: Added payment-config verification and `/api/reviews` assertions.

### Frontend (`frontend/src/`)
- **`frontend/.env` & `frontend/.env.example`**: Configured `VITE_API_BASE_URL=http://127.0.0.1:8000`.
- **`services/apiClient.js`**: Centralized REST client with JWT Bearer token persistence (`aakaar_jwt_token` in `localStorage`) covering catalog, reviews, auth/profile, checkout/tracking, and admin endpoints.
- **`context/StoreContext.jsx`**: Replaced local-only mutations with async FastAPI API calls (`refreshCatalog`, `hydrateUserSession`, `login`, `signup`, `updateProfile`, `placeOrder`, `lookupOrder`, `addProductReview`, `addProduct`, `updateProduct`, `deleteProduct`, `addCategory`, `updateOrderStatus`), tracking `isCatalogLoading` and `apiConnected` state.
- **`pages/AuthPage.jsx`**: Live JWT login and registration against `/api/auth/login` and `/api/auth/register` with inline server errors and demo Customer/Admin shortcuts.
- **`pages/CheckoutPage.jsx`**: Fetches `/api/orders/payment-config`, lets shoppers pick UPI, Hosted Card Gateway, or Cash on Delivery (no raw card fields), creates persistent orders in PostgreSQL, and links to `/track-order`.
- **`pages/AccountPage.jsx`**: Live profile editing (`PATCH /api/auth/me`), persisted customer order history (`GET /api/orders/my`), and guest-accessible order tracking (`GET /api/orders/track/{reference}`).
- **`pages/ProductDetailsPage.jsx`**: Live review submission (`POST /api/products/{id}/reviews`) with validation and loading state.
- **`pages/AdminPage.jsx`**: JWT-protected Admin Studio tabs synced with `/api/admin/*` endpoints plus an Edit Arrangement modal (`PATCH /api/admin/products/{id}`).

## Verification
- Production Vite build (`npm run build`)
- Automated FastAPI + SQLAlchemy `pytest` suite (`backend/.venv/Scripts/python.exe -m pytest -v`)
- Live full-stack browser E2E check across React (`:5173`), FastAPI (`:8000`), and Docker PostgreSQL (`:5432`)
