from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import admin, auth, catalog, orders

app = FastAPI(
    title=settings.app_name,
    version="0.3.0",
    description=(
        "REST API backend for Aakaar (by Sidhi) — Handmade Pipe Cleaner Flowers, "
        "LED Floral Lamps, and Botanical Decor."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["System"])
def health_check():
    """Simple health check endpoint verifying API readiness."""
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "phase": "Phase 3 — FastAPI REST Backend",
    }


app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(orders.router)
app.include_router(admin.router)
