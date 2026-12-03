# Aakaar (by Sidhi) — AI-Powered Handmade Pipe Cleaner Flower E-Commerce Platform

Aakaar (by Sidhi) is an editorial, full-stack e-commerce and business intelligence platform for a luxury handmade pipe cleaner (chenille stem) flower & botanical decor atelier.

## Visual Identity
- **Warm Ivory (`#FAF8F3`)**: Primary canvas and breathable gallery backgrounds
- **Soft Sage (`#A3B18A`)**: Botanical accents, badges, and subtle dividers
- **Forest Green (`#344E41`)**: Primary actions, deep editorial contrast, and brand anchors
- **Blush Pink (`#E8B4B8`)**: Delicate floral highlights and soft warmth
- **Charcoal (`#292929`)**: High-contrast editorial typography
- **Typography**: `Cormorant Garamond` (editorial serif headings) + `Plus Jakarta Sans` (clean sans-serif UI/body)

## Architecture & Development Roadmap
1. **Phase 1 (Done)**: UI/UX prototype, design system, and customer-facing React + Tailwind frontend prototype
2. **Phase 2 (Done)**: Full frontend interactivity, Aakaar (by Sidhi) branding, INR (`₹`) pricing, 46 real products, form validation, and role-protected Admin Dashboard
3. **Phase 3 (Done)**: Python FastAPI backend, REST APIs, Pydantic validation, JWT authentication, and automated pytest suite
4. **Phase 4 (Done)**: PostgreSQL database integration, SQLAlchemy 2.0 ORM models, Alembic migrations (`alembic/`), Docker Compose (`docker-compose.yml`), and database seeding
5. **Phase 5 (Done)**: Complete e-commerce checkout, JWT auth, inventory management, live order tracking, and full-stack React ↔ FastAPI + PostgreSQL integration
6. **Phase 6 (Done)**: Data collection & sales analytics pipeline (Pandas, NumPy, Matplotlib, Plotly, CSV exports, and Admin Sales Analytics dashboard)
7. **Phase 7 (Done)**: Machine Learning modules (Scikit-learn K-Means customer segmentation, LinearRegression demand forecasting, TF-IDF cosine recommendations, and inventory intelligence)
8. **Phase 8 (Done — Production Ready v1.0.0)**: Automated backend & frontend tests, route code-splitting, FastAPI GZip + security headers, Nginx SPA reverse-proxy Dockerfiles, full-stack Compose, and GitHub Actions CI

## Deploying on Vercel (Multi-Service)
Root `vercel.json` deploys both `frontend` (Vite SPA) and `backend` (FastAPI + ML) under one domain via Vercel Services (`/api/(.*)` → `backend`, `/(.*)` → `frontend`).
- See [VERCEL_DEPLOYMENT.md](docs/VERCEL_DEPLOYMENT.md) for Neon/Supabase PostgreSQL setup and required environment variables.
- Local full-stack Vercel test: `npx vercel dev`

## Running Full Stack with Docker
### Database Only (Local Dev Mode)
```bash
docker compose up -d
```

### Full 3-Tier Production Stack (`Postgres` + `FastAPI` + `Nginx React`)
```bash
docker compose --profile fullstack up --build -d
```
- **Storefront**: `http://localhost:3000`
- **Swagger API**: `http://localhost:8000/docs`

## Running Automated Tests
```bash
# Backend pytest suite (9 tests)
cd backend && .\.venv\Scripts\python.exe -m pytest -v

# Frontend unit tests & production build
cd frontend && npm test && npm run build
```

## Running Locally
### Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

### Backend (`http://localhost:8000/docs`)
```bash
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```
