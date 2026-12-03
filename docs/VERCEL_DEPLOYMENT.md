# Deploying Aakaar (`by Sidhi`) on Vercel (Multi-Service Architecture)

This repository is configured to deploy as a single **Vercel Services** project containing both the Vite React storefront (`frontend/`) and the Python FastAPI + ML backend (`backend/`).

## 1. Architecture (`vercel.json`)
- **`frontend`** (`root: "frontend"`, `framework: "vite"`, `outputDirectory: "dist"`):
  - Serves the React SPA (`/` and deep-linked React Router paths via `frontend/vercel.json` fallback).
  - Browser calls use relative `/api/...` URLs (`frontend/src/services/apiClient.js`).
  - Declares a service binding `BACKEND_URL` targeting `backend` (`frontend/vite.config.js` reads `process.env.BACKEND_URL || 'http://127.0.0.1:8000'` for proxy support).
- **`backend`** (`root: "backend"`, `framework: "fastapi"`, `entrypoint: "app.main:app"`):
  - Exposed publicly at `/api/(.*)`, `/docs`, and `/openapi.json` via top-level `rewrites` in root `vercel.json`.

## 2. Database & Serverless Compatibility Notes
- **Cloud PostgreSQL Required**: SQLite files cannot persist across Vercel serverless function invocations. Provision a managed PostgreSQL database (such as **Neon**, **Vercel Postgres**, or **Supabase**) and set `DATABASE_URL` in Vercel Project Environment Variables.
- **`postgres://` Auto-Normalization**: `backend/app/core/config.py` converts `postgres://` and `postgresql://` connection strings automatically into `postgresql+psycopg://`.
- **Serverless Connection Pooling (`NullPool`)**: When `VERCEL` or `VERCEL_ENV` is detected, `backend/app/db/session.py` enables SQLAlchemy `NullPool` so short-lived serverless functions never exhaust Postgres connection limits.
- **Read-Only Lambda Filesystem**: Matplotlib caches fonts into `tempfile.gettempdir()/matplotlib` (`/tmp/matplotlib` on Vercel) via `MPLCONFIGDIR`.
- **Python Bundle Size**: Pandas + NumPy + Matplotlib + Plotly + Scikit-learn + SciPy total ~390 MB unzipped, fitting under Vercel's 500 MB Python function limit (or enable **Large Functions** / trim unused packages if expanding ML dependencies later).

## 3. Required Vercel Project Environment Variables
Set these in **Vercel Dashboard → Project Settings → Environment Variables** (never commit secrets):
- `APP_ENV=production`
- `SECRET_KEY=<long-random-secret>`
- `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DBNAME?sslmode=require`
- `ADMIN_EMAIL=admin@aakaar.studio`
- `ADMIN_PASSWORD=<strong-production-password>`
- `PAYMENT_PROVIDER=razorpay` *(optional: `RAZORPAY_KEY_ID`, `STRIPE_PUBLISHABLE_KEY`)*

## 4. Testing Locally & Deploying
1. **Run both services together via Vercel CLI**:
   ```bash
   npx vercel dev
   ```
2. **Or run separately without Vercel CLI** (Vite automatically proxies `/api` to `http://127.0.0.1:8000`):
   ```bash
   docker compose up -d
   cd backend && .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
   cd frontend && npm run dev
   ```
3. **Deploy to Vercel**:
   - Import `devmalviya0/aakaar-ecommerce-ai` in Vercel with **Root Directory = `./`** (so Vercel detects root `vercel.json`), set the Environment Variables above, and deploy.
   - Or run `npx vercel --prod` from the repository root.
