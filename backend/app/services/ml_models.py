import base64
from io import BytesIO
import os
import tempfile
from typing import Any

os.environ.setdefault("MPLCONFIGDIR", os.path.join(tempfile.gettempdir(), "matplotlib"))
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LinearRegression
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
from sqlalchemy.orm import Session

from app.models.catalog import Product
from app.services.analytics import PALETTE, build_dataframes


def _fig_to_data_url(fig: plt.Figure) -> str:
    buf = BytesIO()
    fig.savefig(buf, format="png", dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)
    return f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode('ascii')}"


def _price_tier_token(price: int) -> str:
    if price <= 500:
        return "tier_gift_budget"
    if price <= 1000:
        return "tier_classic_mid"
    if price <= 1500:
        return "tier_atelier_premium"
    return "tier_luxury_signature"


def recommend_similar_products(
    db: Session,
    product_id_or_slug: str,
    limit: int = 3,
) -> dict[str, Any]:
    """
    Content-based recommender built with Scikit-learn TfidfVectorizer + cosine_similarity
    over product titles, categories, botanical descriptions, colors, and price tiers.
    """
    products = db.query(Product).all()
    if not products:
        return {"sourceProductId": product_id_or_slug, "algorithm": "TF-IDF + Cosine Similarity", "recommendations": []}

    target_idx = next(
        (
            idx
            for idx, p in enumerate(products)
            if p.id == product_id_or_slug or p.slug == product_id_or_slug
        ),
        None,
    )
    if target_idx is None:
        return {"sourceProductId": product_id_or_slug, "algorithm": "TF-IDF + Cosine Similarity", "recommendations": []}

    corpus = [
        " ".join(
            [
                p.name,
                p.category_label,
                p.category_slug.replace("-", " "),
                p.short_description or "",
                p.description or "",
                " ".join(p.colors or []),
                p.badge or "",
                _price_tier_token(int(p.price)),
            ]
        )
        for p in products
    ]

    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform(corpus)
    sims = cosine_similarity(tfidf_matrix[target_idx], tfidf_matrix).flatten()

    target_prod = products[target_idx]
    ranked_indices = np.argsort(-sims)
    recommendations: list[dict[str, Any]] = []
    for idx in ranked_indices:
        if idx == target_idx:
            continue
        cand = products[int(idx)]
        score = float(sims[int(idx)])
        same_cat = cand.category_slug == target_prod.category_slug
        reason = (
            "Same handmade collection & botanical palette"
            if same_cat
            else "Matched botanical theme & gift tier"
        )
        recommendations.append(
            {
                "product": cand.to_dict(),
                "similarityScore": round(score * 100, 1),
                "reason": reason,
            }
        )
        if len(recommendations) >= limit:
            break

    return {
        "sourceProductId": target_prod.id,
        "sourceProductName": target_prod.name,
        "algorithm": "Scikit-learn TF-IDF + Cosine Similarity",
        "recommendations": recommendations,
    }


def segment_customers_kmeans(db: Session) -> dict[str, Any]:
    """
    Cluster registered customers using Scikit-learn StandardScaler + KMeans
    across Order Frequency, Total Monetary Spend, and Average Basket Size.
    """
    customers_df = build_dataframes(db)["customers"]
    if customers_df.empty:
        return {
            "algorithm": "Scikit-learn KMeans + StandardScaler",
            "k": 0,
            "clusters": [],
            "customers": [],
            "chartPng": "",
        }

    features = customers_df[["ordersCount", "totalSpent", "avgOrderValue"]].to_numpy(dtype=float)
    unique_rows = len(np.unique(features, axis=0))
    k = min(3, max(1, unique_rows))

    scaler = StandardScaler()
    scaled = scaler.fit_transform(features) if unique_rows > 1 else features

    kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
    raw_labels = kmeans.fit_predict(scaled)
    customers_df = customers_df.copy()
    customers_df["rawCluster"] = raw_labels

    # Order cluster IDs by average spend ascending so names remain meaningful & deterministic
    cluster_spend = (
        customers_df.groupby("rawCluster")["totalSpent"].mean().sort_values(ascending=False).index.tolist()
    )
    rank_names = ["VIP Collector", "Regular Patron", "New Explorer"]
    rank_colors = [PALETTE["forest"], PALETTE["sage"], PALETTE["blush"]]
    label_map = {
        cid: (rank_names[pos] if pos < len(rank_names) else f"Segment {pos + 1}")
        for pos, cid in enumerate(cluster_spend)
    }
    color_map = {
        cid: (rank_colors[pos] if pos < len(rank_colors) else PALETTE["charcoal"])
        for pos, cid in enumerate(cluster_spend)
    }
    customers_df["segment"] = customers_df["rawCluster"].map(label_map)

    total_cust = max(1, len(customers_df))
    clusters = []
    for cid in cluster_spend:
        sub = customers_df[customers_df["rawCluster"] == cid]
        clusters.append(
            {
                "segment": label_map[cid],
                "customersCount": int(len(sub)),
                "sharePct": round((len(sub) / total_cust) * 100, 1),
                "avgMonetary": round(float(sub["totalSpent"].mean()), 2),
                "avgFrequency": round(float(sub["ordersCount"].mean()), 2),
                "avgBasket": round(float(sub["avgOrderValue"].mean()), 2),
            }
        )

    # Matplotlib scatter plot of Frequency vs Monetary Spend colored by K-Means segment
    fig, ax = plt.subplots(figsize=(6.4, 3.8), facecolor=PALETTE["bg"])
    ax.set_facecolor(PALETTE["card"])
    for cid in cluster_spend:
        sub = customers_df[customers_df["rawCluster"] == cid]
        ax.scatter(
            sub["ordersCount"],
            sub["totalSpent"],
            s=110,
            color=color_map[cid],
            edgecolors=PALETTE["charcoal"],
            linewidths=0.8,
            label=label_map[cid],
            zorder=3,
        )
        for _, row in sub.iterrows():
            first_name = str(row["name"]).split(" ")[0]
            ax.annotate(
                first_name,
                (row["ordersCount"], row["totalSpent"]),
                textcoords="offset points",
                xytext=(6, 5),
                fontsize=8,
                color=PALETTE["charcoal"],
            )

    ax.set_title("Customer Segments (K-Means RFM)", fontsize=11.5, fontweight="bold", color=PALETTE["charcoal"], pad=10)
    ax.set_xlabel("Order Frequency", fontsize=9, color=PALETTE["muted"])
    ax.set_ylabel("Total Spend (INR)", fontsize=9, color=PALETTE["muted"])
    ax.grid(True, linestyle="--", alpha=0.5, color=PALETTE["grid"], zorder=0)
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    ax.legend(frameon=True, facecolor=PALETTE["bg"], edgecolor=PALETTE["grid"], fontsize=8)
    chart_png = _fig_to_data_url(fig)

    customers_out = [
        {
            "id": row["id"],
            "name": row["name"],
            "email": row["email"],
            "city": row["city"],
            "frequency": int(row["ordersCount"]),
            "monetary": int(row["totalSpent"]),
            "avgOrderValue": float(row["avgOrderValue"]),
            "segment": row["segment"],
        }
        for _, row in customers_df.sort_values(by="totalSpent", ascending=False).iterrows()
    ]

    return {
        "algorithm": "Scikit-learn KMeans + StandardScaler",
        "k": int(k),
        "clusters": clusters,
        "customers": customers_out,
        "chartPng": chart_png,
    }


def forecast_demand(db: Session) -> dict[str, Any]:
    """
    Forecast upcoming studio order revenue using Scikit-learn LinearRegression
    and project category-level monthly demand across all handmade collections.
    """
    frames = build_dataframes(db)
    orders_df = frames["orders"]
    products_df = frames["products"]
    items_df = frames["order_items"]

    # Historical sequence sorted chronologically by order dateLabel / createdAt
    if orders_df.empty:
        historical = []
        weekly_forecast = []
        slope_per_period = 0.0
    else:
        dated_orders = orders_df.copy()
        dated_orders["parsedDate"] = pd.to_datetime(dated_orders["dateLabel"], errors="coerce")
        dated_orders = dated_orders.sort_values(by=["parsedDate", "createdAt"], ascending=[True, True])
        grouped = (
            dated_orders.groupby("dateLabel", sort=False, as_index=False)
            .agg(revenue=("total", "sum"), ordersCount=("id", "count"))
        )
        historical = [
            {
                "period": row["dateLabel"],
                "revenue": int(row["revenue"]),
                "ordersCount": int(row["ordersCount"]),
            }
            for _, row in grouped.iterrows()
        ]

        y = grouped["revenue"].to_numpy(dtype=float)
        X = np.arange(len(y)).reshape(-1, 1)

        if len(y) >= 2:
            model = LinearRegression()
            model.fit(X, y)
            slope_per_period = float(model.coef_[0])
            residuals = y - model.predict(X)
            band = max(250.0, float(np.std(residuals)))
            future_X = np.arange(len(y), len(y) + 4).reshape(-1, 1)
            preds = np.maximum(800.0, model.predict(future_X))
        else:
            slope_per_period = 0.0
            base = float(y[0]) if len(y) else 1500.0
            band = max(250.0, base * 0.15)
            preds = np.array([base * factor for factor in (1.05, 1.1, 1.15, 1.2)])

        weekly_forecast = [
            {
                "period": f"Next Period +{i + 1}",
                "predictedRevenue": int(round(float(val))),
                "lowerBound": int(round(max(0.0, float(val) - band))),
                "upperBound": int(round(float(val) + band)),
            }
            for i, val in enumerate(preds)
        ]

    # Category demand projection combining historical sales + rating momentum + stock capacity
    cat_sales = (
        items_df.groupby("categoryLabel", as_index=False)
        .agg(unitsSold=("quantity", "sum"), historicalRevenue=("lineTotal", "sum"))
        if not items_df.empty
        else pd.DataFrame(columns=["categoryLabel", "unitsSold", "historicalRevenue"])
    )
    cat_prod = (
        products_df.groupby("categoryLabel", as_index=False)
        .agg(
            skuCount=("id", "count"),
            avgPrice=("price", "mean"),
            avgRating=("rating", "mean"),
            totalReviews=("reviewCount", "sum"),
        )
        if not products_df.empty
        else pd.DataFrame(columns=["categoryLabel", "skuCount", "avgPrice", "avgRating", "totalReviews"])
    )
    cat_df = cat_prod.merge(cat_sales, on="categoryLabel", how="left").fillna(0)

    category_forecasts = []
    for _, row in cat_df.iterrows():
        base_demand = max(2.0, float(row["unitsSold"]) * 2.5 + float(row["totalReviews"]) * 0.12)
        rating_boost = max(0.95, float(row["avgRating"]) / 4.6)
        projected_units = int(round(base_demand * rating_boost))
        projected_rev = int(round(projected_units * float(row["avgPrice"])))
        signal = "High Growth" if projected_units >= 10 else "Steady Demand"
        category_forecasts.append(
            {
                "category": row["categoryLabel"],
                "skuCount": int(row["skuCount"]),
                "projectedMonthlyUnits": projected_units,
                "projectedMonthlyRevenue": projected_rev,
                "growthSignal": signal,
            }
        )
    category_forecasts.sort(key=lambda item: item["projectedMonthlyRevenue"], reverse=True)

    # Matplotlib Forecast Trend Line Chart
    fig, ax = plt.subplots(figsize=(6.8, 3.8), facecolor=PALETTE["bg"])
    ax.set_facecolor(PALETTE["card"])
    hist_labels = [h["period"] for h in historical]
    hist_vals = [h["revenue"] for h in historical]
    pred_labels = [f["period"].replace("Next Period ", "F") for f in weekly_forecast]
    pred_vals = [f["predictedRevenue"] for f in weekly_forecast]

    if hist_vals:
        hx = np.arange(len(hist_vals))
        ax.plot(hx, hist_vals, marker="o", linewidth=2.4, color=PALETTE["forest"], label="Observed Revenue (INR)")
        if pred_vals:
            px = np.arange(len(hist_vals) - 1, len(hist_vals) + len(pred_vals))
            py = [hist_vals[-1]] + pred_vals
            ax.plot(px, py, marker="s", linestyle="--", linewidth=2.2, color=PALETTE["blush"], label="LinearRegression Forecast")
            lows = [hist_vals[-1]] + [f["lowerBound"] for f in weekly_forecast]
            highs = [hist_vals[-1]] + [f["upperBound"] for f in weekly_forecast]
            ax.fill_between(px, lows, highs, color=PALETTE["blush"], alpha=0.22)
        all_labels = hist_labels + pred_labels
        ax.set_xticks(np.arange(len(all_labels)))
        ax.set_xticklabels(all_labels, rotation=20, fontsize=8)

    ax.set_title("Revenue Trend & LinearRegression Forecast", fontsize=11.5, fontweight="bold", color=PALETTE["charcoal"], pad=10)
    ax.set_ylabel("Revenue (INR)", fontsize=9, color=PALETTE["muted"])
    ax.grid(True, linestyle="--", alpha=0.5, color=PALETTE["grid"])
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    ax.legend(frameon=True, facecolor=PALETTE["bg"], edgecolor=PALETTE["grid"], fontsize=8)
    chart_png = _fig_to_data_url(fig)

    return {
        "algorithm": "Scikit-learn LinearRegression + Confidence Band",
        "trendSlopePerPeriod": round(slope_per_period, 2),
        "historical": historical,
        "forecast": weekly_forecast,
        "categoryForecasts": category_forecasts,
        "chartPng": chart_png,
    }


def compute_inventory_intelligence(db: Session) -> dict[str, Any]:
    """
    Score inventory risk & recommend studio restock batch quantities
    combining stock scarcity, historical sales velocity, and rating demand.
    """
    frames = build_dataframes(db)
    products_df = frames["products"]
    items_df = frames["order_items"]

    if products_df.empty:
        return {
            "algorithm": "Weighted Multi-Factor Risk Scoring",
            "urgentCount": 0,
            "watchCount": 0,
            "healthyCount": 0,
            "recommendations": [],
        }

    sold_map = (
        items_df.groupby("productId")["quantity"].sum().to_dict()
        if not items_df.empty
        else {}
    )

    rows = []
    for _, p in products_df.iterrows():
        stock = int(p["stock"])
        sold = int(sold_map.get(p["id"], 0))
        reviews = int(p["reviewCount"])
        # Estimated weekly studio run-rate combining actual orders + review traction
        weekly_velocity = max(0.6, sold * 1.5 + (reviews / 25.0))
        days_cover = int(round((stock / weekly_velocity) * 7)) if weekly_velocity > 0 else 60
        scarcity_component = max(0.0, (12 - min(12, stock)) / 12.0) * 65.0
        demand_component = min(35.0, weekly_velocity * 8.0)
        urgency_score = round(min(100.0, scarcity_component + demand_component), 1)

        if stock <= 4 or urgency_score >= 70:
            priority = "Urgent Restock"
            suggested_qty = max(10, int(round(weekly_velocity * 4)) - stock)
        elif stock <= 8 or urgency_score >= 45:
            priority = "Restock Soon"
            suggested_qty = max(6, int(round(weekly_velocity * 3)) - stock)
        else:
            priority = "Healthy Stock"
            suggested_qty = 0

        rows.append(
            {
                "id": p["id"],
                "name": p["name"],
                "categoryLabel": p["categoryLabel"],
                "currentStock": stock,
                "price": int(p["price"]),
                "unitsSold": sold,
                "daysOfCover": days_cover,
                "urgencyScore": urgency_score,
                "priority": priority,
                "suggestedRestockQty": max(0, suggested_qty),
            }
        )

    rows.sort(key=lambda r: (-r["urgencyScore"], r["currentStock"]))
    urgent_cnt = sum(1 for r in rows if r["priority"] == "Urgent Restock")
    watch_cnt = sum(1 for r in rows if r["priority"] == "Restock Soon")
    healthy_cnt = sum(1 for r in rows if r["priority"] == "Healthy Stock")

    return {
        "algorithm": "Demand Velocity + Stock Scarcity Risk Scorer",
        "urgentCount": urgent_cnt,
        "watchCount": watch_cnt,
        "healthyCount": healthy_cnt,
        "recommendations": rows[:15],
    }


def get_full_ml_overview(db: Session) -> dict[str, Any]:
    """Aggregate all Phase 7 Scikit-learn ML insights for the Admin ML Intelligence tab."""
    segments = segment_customers_kmeans(db)
    forecast = forecast_demand(db)
    inventory = compute_inventory_intelligence(db)
    sample_recs = recommend_similar_products(db, "bc-001", limit=3)

    return {
        "phase": "Phase 7 — Machine Learning Intelligence",
        "modelsReady": 4,
        "segmentation": segments,
        "forecasting": forecast,
        "inventoryIntelligence": inventory,
        "sampleRecommendations": sample_recs,
    }
