from contextlib import asynccontextmanager
import time
from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy import inspect, text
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
        if not inspect(engine).has_table("categories"):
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
    version="1.0.0",
    description=(
        "REST API backend for Aakaar (by Sidhi) — Handmade Pipe Cleaner Flowers, "
        "LED Floral Lamps, and Botanical Decor backed by PostgreSQL + Pandas + Scikit-learn ML."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_and_timing_headers(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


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
        "runtime": "vercel-serverless" if settings.is_serverless else "asgi",
        "version": "1.0.0",
        "phase": "Phase 8 — Production Ready (v1.0.0)",
        "database": db_status,
    }


app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(orders.router)
app.include_router(admin.router)
app.include_router(analytics.router)
app.include_router(ml.router)
