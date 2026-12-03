"""
Standalone Phase 6 Data Collection & Cleaning CLI Pipeline.

Run from backend/:
    python -m app.analytics_pipeline
"""

from pathlib import Path
import json

from app.db.session import SessionLocal
from app.services.analytics import compute_sales_analytics, export_dataset_csv


def run_cli_pipeline(output_dir: Path | None = None) -> Path:
    target_dir = output_dir or (Path(__file__).resolve().parents[1] / "exports")
    target_dir.mkdir(parents=True, exist_ok=True)

    db = SessionLocal()
    try:
        summary = compute_sales_analytics(db)
        (target_dir / "sales_analytics_summary.json").write_text(
            json.dumps(summary, indent=2),
            encoding="utf-8",
        )
        for dataset in ("orders", "products", "customers"):
            filename, csv_data = export_dataset_csv(db, dataset)
            (target_dir / filename).write_text(csv_data, encoding="utf-8")
    finally:
        db.close()

    return target_dir


if __name__ == "__main__":
    exported_to = run_cli_pipeline()
    print(f"[Aakaar Phase 6 Pipeline] Exported cleaned datasets & summary JSON to: {exported_to}")
