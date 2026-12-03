from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.base import Base
from app.db.seed import seed_database
from app.db.session import SessionLocal, engine, get_db
import app.models  # noqa: F401
from app.routers import admin, analytics, auth, catalog, ml, orders


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Ensure tables exist and seed initial catalog when database is reachable."""
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
    except Exception as exc:
        print(f"[Aakaar Startup Warning] Database not reachable yet: {exc}")
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.7.0",
    description=(
        "REST API backend for Aakaar (by Sidhi) — Handmade Pipe Cleaner Flowers, "
        "LED Floral Lamps, and Botanical Decor backed by PostgreSQL + Pandas + Scikit-learn ML."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["System"])
def health_check(db: Session = Depends(get_db)):
    """Health check verifying FastAPI readiness and database connectivity."""
    db_status = "disconnected"
    try:
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "unavailable"

    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "phase": "Phase 7 — Machine Learning Intelligence",
        "database": db_status,
    }


app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(orders.router)
app.include_router(admin.router)
app.include_router(analytics.router)
app.include_router(ml.router)
