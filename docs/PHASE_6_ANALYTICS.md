# Phase 6 — Data Collection & Sales Analytics Pipeline (`Aakaar by Sidhi`)

## Overview
Phase 6 turns Aakaar's live PostgreSQL transactional tables (`orders`, `order_items`, `products`, `categories`, `users`, `reviews`) into an automated **Python Data Collection & Analytics Pipeline** powered by **Pandas**, **NumPy**, **Matplotlib**, and **Plotly**, rendered directly inside the Admin Studio **Sales Reports** tab and also runnable as a standalone CLI data pipeline.

## Architecture & Pipeline Flow
1. **Extract (SQLAlchemy -> Pandas)**: `build_dataframes(db)` reads live PostgreSQL tables into normalized Pandas DataFrames (`categories`, `products`, `orders`, `order_items`, `customers`, `reviews`).
2. **Transform & Aggregate (Pandas + NumPy)**:
   - Computes statistical KPIs using NumPy (`np.mean`, `np.median`, `np.percentile(..., 90)`, `np.histogram` for price brackets).
   - Computes Category Revenue, Stock Valuation, Fulfillment Funnel, City Sales Breakdown, Top Revenue Arrangements, Low-Stock Reorder Watchlist, and a Customer **RFM Feature Table** (`Frequency`, `Monetary`, `Average Basket`, `Cohort Hint`) ready for Phase 7 K-Means clustering.
3. **Visualize & Export (Matplotlib + Plotly + CSV)**:
   - Renders two high-DPI editorial **Matplotlib** PNG charts (`categoryRevenuePng` and `inventoryDistributionPng`) styled in Aakaar's Forest/Sage/Blush/Ivory palette, plus interactive **Plotly** JSON chart specs.
   - Exposes cleaned Pandas CSV exports (`orders`, `products`, `customers`).

## Key Files & Endpoints
- **`backend/app/services/analytics.py`**: Core Pandas/NumPy analytics computation, Matplotlib PNG & Plotly JSON generation, and CSV serialization.
- **`backend/app/routers/analytics.py`**: JWT Admin-protected routes:
  - `GET /api/admin/analytics/summary`
  - `GET /api/admin/analytics/charts`
  - `GET /api/admin/analytics/export/{dataset}` (`orders`, `products`, `customers`)
- **`backend/app/analytics_pipeline.py`**: Standalone CLI script (`python -m app.analytics_pipeline`) that writes cleaned CSV datasets + `sales_analytics_summary.json` into `backend/exports/`.
- **`frontend/src/components/admin/SalesAnalyticsTab.jsx`**: Upgraded Admin **Sales Reports** tab displaying live NumPy KPIs, Matplotlib PNG charts, Category/City/Funnel rollups, Top Products, Low-Stock Watchlist, RFM Feature Table, and one-click CSV export buttons.
