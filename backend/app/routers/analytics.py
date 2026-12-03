from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.services.analytics import (
    compute_sales_analytics,
    export_dataset_csv,
    generate_analytics_charts,
)

router = APIRouter(
    prefix="/api/admin/analytics",
    tags=["Sales Analytics (Phase 6)"],
    dependencies=[Depends(require_admin)],
)


@router.get("/summary")
def get_analytics_summary(db: Session = Depends(get_db)):
    """Return live Pandas + NumPy KPIs, category rollups, RFM table, and stock alerts."""
    return compute_sales_analytics(db)


@router.get("/charts")
def get_analytics_charts(db: Session = Depends(get_db)):
    """Return Matplotlib PNG charts and Plotly JSON specs alongside summary analytics."""
    return generate_analytics_charts(db)


@router.get("/export/{dataset}")
def download_analytics_csv(dataset: str, db: Session = Depends(get_db)):
    """Export cleaned Pandas DataFrames (orders, products, or customers) as CSV."""
    try:
        filename, csv_content = export_dataset_csv(db, dataset.lower())
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    return Response(
        content=csv_content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
