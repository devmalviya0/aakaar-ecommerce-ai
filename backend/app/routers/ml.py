from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.services.ml_models import (
    compute_inventory_intelligence,
    forecast_demand,
    get_full_ml_overview,
    segment_customers_kmeans,
)

router = APIRouter(
    prefix="/api/admin/ml",
    tags=["Machine Learning (Phase 7)"],
    dependencies=[Depends(require_admin)],
)


@router.get("/overview")
def get_ml_overview(db: Session = Depends(get_db)):
    """Run all 4 Scikit-learn ML modules (K-Means, LinearRegression, TF-IDF, Risk Scoring)."""
    return get_full_ml_overview(db)


@router.get("/segments")
def get_customer_segments(db: Session = Depends(get_db)):
    """Return K-Means RFM customer segmentation clusters and chart."""
    return segment_customers_kmeans(db)


@router.get("/forecast")
def get_demand_forecast(db: Session = Depends(get_db)):
    """Return Scikit-learn LinearRegression demand & category growth projections."""
    return forecast_demand(db)


@router.get("/inventory")
def get_inventory_intelligence(db: Session = Depends(get_db)):
    """Return weighted demand-velocity restock risk & quantity intelligence."""
    return compute_inventory_intelligence(db)
