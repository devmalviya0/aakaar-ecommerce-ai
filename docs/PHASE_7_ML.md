# Phase 7 — Machine Learning Modules (`Aakaar by Sidhi`)

## Overview
Phase 7 equips **Aakaar** with 4 live **Scikit-learn** machine learning modules trained dynamically against the PostgreSQL store database, powering both storefront shopping personalization and the Admin **ML Intelligence** dashboard.

## Implemented ML Modules (`backend/app/services/ml_models.py`)
1. **Customer Segmentation (`StandardScaler` + `KMeans`)**:
   - Features: `ordersCount` (Frequency), `totalSpent` (Monetary), and `avgOrderValue` (Average Basket).
   - Clusters registered buyers deterministically (`random_state=42`) into meaningful segments (`VIP Collector`, `Regular Patron`, `New Explorer`) and renders a Matplotlib RFM cluster scatter chart.
2. **Demand & Revenue Forecasting (`LinearRegression`)**:
   - Fits a chronological regression trend across recorded order periods, projects the next **4 studio periods** with residual confidence bands (`lowerBound` – `upperBound`), and computes projected monthly unit demand & growth signals per category.
3. **Content-Based Product Recommendations (`TfidfVectorizer` + `cosine_similarity`)**:
   - Vectorizes product titles, category names, craft descriptions, color palettes, badges, and price tiers with unigram + bigram TF-IDF features.
   - Public storefront endpoint `GET /api/products/{slug_or_id}/recommendations` powers **"Pair With Other Blooms"** on `ProductDetailsPage` with live similarity match scores (`% style & craft match`).
4. **Smart Inventory Intelligence**:
   - Scores every handmade SKU (`0–100`) using demand velocity and stock scarcity (`daysOfCover`, `priority`, and exact `suggestedRestockQty` batches).

## Endpoints & UI
- **Public Storefront**: `GET /api/products/{slug_or_id}/recommendations`
- **Admin ML Suite** (`backend/app/routers/ml.py`, JWT Admin protected):
  - `GET /api/admin/ml/overview`
  - `GET /api/admin/ml/segments`
  - `GET /api/admin/ml/forecast`
  - `GET /api/admin/ml/inventory`
- **Frontend UI**:
  - `frontend/src/components/admin/MlIntelligenceTab.jsx` (Admin → **ML Intelligence** tab)
  - `frontend/src/pages/ProductDetailsPage.jsx` ("Recommended via TF-IDF Similarity" section)
