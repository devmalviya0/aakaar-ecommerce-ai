import base64
from io import BytesIO
import json
import os
import tempfile
from typing import Any

os.environ.setdefault("MPLCONFIGDIR", os.path.join(tempfile.gettempdir(), "matplotlib"))
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import plotly.graph_objects as go
from sqlalchemy.orm import Session, selectinload

from app.models.catalog import Category, Product, Review
from app.models.order import Order
from app.models.user import User
from app.services.store import ORDER_STATUS_FLOW

PALETTE = {
    "bg": "#FAF7F2",
    "card": "#FFFFFF",
    "forest": "#1E4D3A",
    "sage": "#5F7A69",
    "blush": "#E7B7A6",
    "charcoal": "#1F2923",
    "muted": "#5C6660",
    "grid": "#E7DFD3",
}


def _extract_city(shipping_address: str, fallback: str = "Other") -> str:
    parts = [p.strip() for p in (shipping_address or "").split(",") if p.strip()]
    if len(parts) >= 2:
        candidate = parts[-1].split(" ")[0].strip()
        if candidate and not candidate.isdigit():
            return candidate
    return fallback


def build_dataframes(db: Session) -> dict[str, pd.DataFrame]:
    """Load transactional tables from SQLAlchemy into cleaned Pandas DataFrames."""
    categories = db.query(Category).all()
    products = db.query(Product).all()
    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.asc())
        .all()
    )
    customers = db.query(User).filter(User.role == "customer").all()
    reviews = db.query(Review).all()

    categories_df = pd.DataFrame(
        [{"slug": c.slug, "name": c.name} for c in categories]
    )

    products_rows = [
        {
            "id": p.id,
            "name": p.name,
            "categorySlug": p.category_slug,
            "categoryLabel": p.category_label,
            "price": int(p.price),
            "stock": int(p.stock),
            "stockValue": int(p.price) * int(p.stock),
            "rating": float(p.rating),
            "reviewCount": int(p.review_count),
            "badge": p.badge or "",
            "isFeatured": bool(p.is_featured),
        }
        for p in products
    ]
    products_df = pd.DataFrame(
        products_rows,
        columns=[
            "id",
            "name",
            "categorySlug",
            "categoryLabel",
            "price",
            "stock",
            "stockValue",
            "rating",
            "reviewCount",
            "badge",
            "isFeatured",
        ],
    )

    user_city_map = {u.id: (u.city or "").strip() for u in customers}
    product_meta = {p.id: (p.category_slug, p.category_label) for p in products}

    orders_rows: list[dict[str, Any]] = []
    items_rows: list[dict[str, Any]] = []
    for o in orders:
        city = user_city_map.get(o.user_id or "", "") or _extract_city(o.shipping_address)
        units_count = sum(int(i.quantity) for i in o.items)
        orders_rows.append(
            {
                "id": o.id,
                "userId": o.user_id or "",
                "customerName": o.customer_name,
                "customerEmail": o.customer_email,
                "city": city,
                "status": o.status,
                "stepIndex": int(o.step_index),
                "dateLabel": o.date_label,
                "total": int(o.total),
                "unitsCount": int(units_count),
                "createdAt": o.created_at.isoformat() if o.created_at else "",
            }
        )
        for item in o.items:
            cat_slug, cat_label = product_meta.get(
                item.product_id or "", ("uncategorized", "Custom / Other")
            )
            items_rows.append(
                {
                    "orderId": o.id,
                    "productId": item.product_id or "",
                    "productName": item.product_name,
                    "categorySlug": cat_slug,
                    "categoryLabel": cat_label,
                    "quantity": int(item.quantity),
                    "unitPrice": int(item.unit_price),
                    "lineTotal": int(item.unit_price) * int(item.quantity),
                }
            )

    orders_df = pd.DataFrame(
        orders_rows,
        columns=[
            "id",
            "userId",
            "customerName",
            "customerEmail",
            "city",
            "status",
            "stepIndex",
            "dateLabel",
            "total",
            "unitsCount",
            "createdAt",
        ],
    )
    order_items_df = pd.DataFrame(
        items_rows,
        columns=[
            "orderId",
            "productId",
            "productName",
            "categorySlug",
            "categoryLabel",
            "quantity",
            "unitPrice",
            "lineTotal",
        ],
    )

    cust_rows = []
    for u in customers:
        freq = int(u.orders_count)
        monetary = int(u.total_spent)
        if not orders_df.empty:
            user_orders = orders_df[orders_df["customerEmail"] == u.email]
            if not user_orders.empty:
                freq = int(len(user_orders))
                monetary = int(user_orders["total"].sum())
        avg_val = round(monetary / freq, 2) if freq > 0 else 0.0
        cust_rows.append(
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "city": u.city or "Unknown",
                "ordersCount": freq,
                "totalSpent": monetary,
                "avgOrderValue": avg_val,
                "joinedAt": u.joined_at,
            }
        )
    customers_df = pd.DataFrame(
        cust_rows,
        columns=[
            "id",
            "name",
            "email",
            "city",
            "ordersCount",
            "totalSpent",
            "avgOrderValue",
            "joinedAt",
        ],
    )

    reviews_df = pd.DataFrame(
        [
            {
                "id": r.id,
                "productId": r.product_id,
                "productName": r.product_name,
                "rating": int(r.rating),
                "author": r.author,
                "location": r.location,
            }
            for r in reviews
        ],
        columns=["id", "productId", "productName", "rating", "author", "location"],
    )

    return {
        "categories": categories_df,
        "products": products_df,
        "orders": orders_df,
        "order_items": order_items_df,
        "customers": customers_df,
        "reviews": reviews_df,
    }


def _classify_rfm_hint(frequency: int, monetary: int) -> str:
    if frequency >= 2 or monetary >= 3000:
        return "Repeat / High-Value Patron"
    if frequency == 1:
        return "Single-Order Buyer"
    return "Engaged Browser"


def compute_sales_analytics(db: Session) -> dict[str, Any]:
    """Compute statistical KPIs, category/city rollups, and RFM dataset using Pandas & NumPy."""
    frames = build_dataframes(db)
    categories_df = frames["categories"]
    products_df = frames["products"]
    orders_df = frames["orders"]
    items_df = frames["order_items"]
    customers_df = frames["customers"]
    reviews_df = frames["reviews"]

    order_totals = orders_df["total"].to_numpy(dtype=float) if not orders_df.empty else np.array([], dtype=float)
    prod_prices = products_df["price"].to_numpy(dtype=float) if not products_df.empty else np.array([], dtype=float)

    total_revenue = int(np.sum(order_totals)) if order_totals.size else 0
    total_orders = int(len(orders_df))
    total_units_sold = int(items_df["quantity"].sum()) if not items_df.empty else 0
    avg_order_value = round(float(np.mean(order_totals)), 2) if order_totals.size else 0.0
    median_order_value = round(float(np.median(order_totals)), 2) if order_totals.size else 0.0
    p90_order_value = round(float(np.percentile(order_totals, 90)), 2) if order_totals.size else 0.0

    repeat_rate = (
        round(float((customers_df["ordersCount"] >= 2).mean() * 100), 1)
        if not customers_df.empty
        else 0.0
    )
    inventory_valuation = int(products_df["stockValue"].sum()) if not products_df.empty else 0
    total_stock_units = int(products_df["stock"].sum()) if not products_df.empty else 0
    avg_catalog_price = round(float(np.mean(prod_prices)), 2) if prod_prices.size else 0.0
    low_stock_count = int((products_df["stock"] <= 8).sum()) if not products_df.empty else 0
    avg_rating = (
        round(float(products_df["rating"].mean()), 2)
        if not products_df.empty
        else 5.0
    )

    # Category rollups via Pandas groupby
    cat_inv = (
        products_df.groupby("categorySlug", as_index=False)
        .agg(productCount=("id", "count"), stockUnits=("stock", "sum"), stockValue=("stockValue", "sum"))
        if not products_df.empty
        else pd.DataFrame(columns=["categorySlug", "productCount", "stockUnits", "stockValue"])
    )
    cat_sales = (
        items_df.groupby("categorySlug", as_index=False)
        .agg(
            revenue=("lineTotal", "sum"),
            unitsSold=("quantity", "sum"),
            ordersCount=("orderId", "nunique"),
        )
        if not items_df.empty
        else pd.DataFrame(columns=["categorySlug", "revenue", "unitsSold", "ordersCount"])
    )

    cat_merged = categories_df.merge(cat_inv, left_on="slug", right_on="categorySlug", how="left")
    cat_merged = cat_merged.merge(cat_sales, left_on="slug", right_on="categorySlug", how="left")
    for col in ("productCount", "stockUnits", "stockValue", "revenue", "unitsSold", "ordersCount"):
        if col in cat_merged.columns:
            cat_merged[col] = cat_merged[col].fillna(0).astype(int)

    cat_rev_total = max(1, int(cat_merged["revenue"].sum())) if not cat_merged.empty else 1
    cat_merged = cat_merged.sort_values(by=["revenue", "stockValue"], ascending=[False, False])

    category_breakdown = [
        {
            "slug": row["slug"],
            "name": row["name"],
            "productCount": int(row["productCount"]),
            "stockUnits": int(row["stockUnits"]),
            "stockValue": int(row["stockValue"]),
            "revenue": int(row["revenue"]),
            "unitsSold": int(row["unitsSold"]),
            "ordersCount": int(row["ordersCount"]),
            "revenueSharePct": round((int(row["revenue"]) / cat_rev_total) * 100, 1)
            if int(cat_merged["revenue"].sum()) > 0
            else 0.0,
        }
        for _, row in cat_merged.iterrows()
    ]

    # Fulfillment pipeline breakdown
    status_breakdown = []
    for st in ORDER_STATUS_FLOW:
        sub = orders_df[orders_df["status"] == st] if not orders_df.empty else orders_df
        cnt = int(len(sub))
        rev = int(sub["total"].sum()) if cnt > 0 else 0
        status_breakdown.append(
            {
                "status": st,
                "ordersCount": cnt,
                "revenue": rev,
                "sharePct": round((cnt / total_orders) * 100, 1) if total_orders > 0 else 0.0,
            }
        )

    # City breakdown
    city_breakdown: list[dict[str, Any]] = []
    if not orders_df.empty:
        city_grp = (
            orders_df.groupby("city", as_index=False)
            .agg(ordersCount=("id", "count"), revenue=("total", "sum"), avgOrderValue=("total", "mean"))
            .sort_values(by="revenue", ascending=False)
        )
        city_breakdown = [
            {
                "city": row["city"],
                "ordersCount": int(row["ordersCount"]),
                "revenue": int(row["revenue"]),
                "avgOrderValue": round(float(row["avgOrderValue"]), 2),
            }
            for _, row in city_grp.iterrows()
        ]

    # Date trend
    sales_trend: list[dict[str, Any]] = []
    if not orders_df.empty:
        trend_grp = (
            orders_df.groupby("dateLabel", sort=False, as_index=False)
            .agg(ordersCount=("id", "count"), revenue=("total", "sum"), unitsSold=("unitsCount", "sum"))
        )
        sales_trend = [
            {
                "date": row["dateLabel"],
                "ordersCount": int(row["ordersCount"]),
                "revenue": int(row["revenue"]),
                "unitsSold": int(row["unitsSold"]),
            }
            for _, row in trend_grp.iterrows()
        ]

    # Top selling products
    top_products: list[dict[str, Any]] = []
    if not items_df.empty:
        top_grp = (
            items_df.groupby(["productId", "productName", "categoryLabel"], as_index=False)
            .agg(unitsSold=("quantity", "sum"), revenue=("lineTotal", "sum"))
            .sort_values(by=["revenue", "unitsSold"], ascending=[False, False])
            .head(8)
        )
        stock_lookup = dict(zip(products_df["id"], products_df["stock"]))
        price_lookup = dict(zip(products_df["id"], products_df["price"]))
        top_products = [
            {
                "productId": row["productId"],
                "name": row["productName"],
                "categoryLabel": row["categoryLabel"],
                "unitsSold": int(row["unitsSold"]),
                "revenue": int(row["revenue"]),
                "currentStock": int(stock_lookup.get(row["productId"], 0)),
                "currentPrice": int(price_lookup.get(row["productId"], 0)),
            }
            for _, row in top_grp.iterrows()
        ]

    # Low-stock watchlist
    low_stock_df = (
        products_df[products_df["stock"] <= 8].sort_values(by=["stock", "price"], ascending=[True, False]).head(10)
        if not products_df.empty
        else products_df
    )
    low_stock_watchlist = [
        {
            "id": row["id"],
            "name": row["name"],
            "categoryLabel": row["categoryLabel"],
            "price": int(row["price"]),
            "stock": int(row["stock"]),
            "severity": "Critical" if int(row["stock"]) <= 3 else "Low",
        }
        for _, row in low_stock_df.iterrows()
    ]

    # NumPy price distribution bins
    bin_edges = [0, 500, 1000, 1500, 100000]
    bin_labels = ["Rs. 0-500", "Rs. 501-1,000", "Rs. 1,001-1,500", "Rs. 1,501+"]
    counts, _ = np.histogram(prod_prices, bins=bin_edges) if prod_prices.size else (np.zeros(4, dtype=int), None)
    price_distribution = [
        {"tier": label, "productCount": int(count)}
        for label, count in zip(bin_labels, counts)
    ]

    # Customer RFM-ready table
    rfm_customers = [
        {
            "id": row["id"],
            "name": row["name"],
            "email": row["email"],
            "city": row["city"],
            "frequency": int(row["ordersCount"]),
            "monetary": int(row["totalSpent"]),
            "avgOrderValue": float(row["avgOrderValue"]),
            "segmentHint": _classify_rfm_hint(int(row["ordersCount"]), int(row["totalSpent"])),
        }
        for _, row in customers_df.sort_values(by=["monetary" if "monetary" in customers_df else "totalSpent"], ascending=False).iterrows()
    ] if not customers_df.empty else []

    return {
        "pipelineEngine": "Pandas + NumPy + SQLAlchemy",
        "kpis": {
            "totalRevenue": total_revenue,
            "totalOrders": total_orders,
            "totalUnitsSold": total_units_sold,
            "averageOrderValue": avg_order_value,
            "medianOrderValue": median_order_value,
            "p90OrderValue": p90_order_value,
            "repeatCustomerRate": repeat_rate,
            "inventoryValuation": inventory_valuation,
            "totalStockUnits": total_stock_units,
            "avgCatalogPrice": avg_catalog_price,
            "lowStockCount": low_stock_count,
            "avgCustomerRating": avg_rating,
            "totalReviews": int(len(reviews_df)),
        },
        "categoryBreakdown": category_breakdown,
        "statusBreakdown": status_breakdown,
        "cityBreakdown": city_breakdown,
        "salesTrend": sales_trend,
        "topProducts": top_products,
        "lowStockWatchlist": low_stock_watchlist,
        "priceDistribution": price_distribution,
        "rfmCustomers": rfm_customers,
    }


def _fig_to_base64_png(fig: plt.Figure) -> str:
    buf = BytesIO()
    fig.savefig(buf, format="png", dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def generate_analytics_charts(db: Session) -> dict[str, Any]:
    """Render Matplotlib PNG visualizations and Plotly JSON chart specs from live analytics."""
    summary = compute_sales_analytics(db)
    categories = summary["categoryBreakdown"]
    price_dist = summary["priceDistribution"]

    # 1. Matplotlib Horizontal Bar Chart: Revenue & Stock Valuation by Category
    fig1, ax1 = plt.subplots(figsize=(7.6, 4.0), facecolor=PALETTE["bg"])
    ax1.set_facecolor(PALETTE["card"])
    cat_names = [c["name"] for c in categories][::-1]
    cat_rev = [c["revenue"] for c in categories][::-1]

    bars = ax1.barh(cat_names, cat_rev, color=PALETTE["forest"], height=0.58, edgecolor="none")
    ax1.set_title("Revenue by Handmade Category (INR)", fontsize=12, fontweight="bold", color=PALETTE["charcoal"], pad=12)
    ax1.set_xlabel("Revenue (INR)", fontsize=9.5, color=PALETTE["muted"])
    ax1.grid(axis="x", linestyle="--", alpha=0.55, color=PALETTE["grid"])
    ax1.set_axisbelow(True)
    for spine in ("top", "right"):
        ax1.spines[spine].set_visible(False)
    ax1.spines["left"].set_color(PALETTE["grid"])
    ax1.spines["bottom"].set_color(PALETTE["grid"])
    ax1.tick_params(colors=PALETTE["charcoal"], labelsize=8.5)

    max_rev = max(cat_rev) if cat_rev else 1
    ax1.set_xlim(0, max(100, max_rev * 1.24))
    for bar, val in zip(bars, cat_rev):
        ax1.text(
            val + max(15, max_rev * 0.02),
            bar.get_y() + bar.get_height() / 2,
            f"Rs. {val:,}",
            va="center",
            ha="left",
            fontsize=8.5,
            color=PALETTE["forest"],
            fontweight="bold",
        )
    category_png = _fig_to_base64_png(fig1)

    # 2. Matplotlib Dual Panel Chart: Price Tiers (NumPy Histogram) & Stock Valuation
    fig2, (ax_left, ax_right) = plt.subplots(1, 2, figsize=(9.4, 3.8), facecolor=PALETTE["bg"])
    for ax in (ax_left, ax_right):
        ax.set_facecolor(PALETTE["card"])
        ax.spines["top"].set_visible(False)
        ax.spines["right"].set_visible(False)
        ax.spines["left"].set_color(PALETTE["grid"])
        ax.spines["bottom"].set_color(PALETTE["grid"])
        ax.tick_params(colors=PALETTE["charcoal"], labelsize=8)

    tier_labels = [p["tier"] for p in price_dist]
    tier_counts = [p["productCount"] for p in price_dist]
    tier_bars = ax_left.bar(tier_labels, tier_counts, color=[PALETTE["sage"], PALETTE["forest"], PALETTE["blush"], PALETTE["charcoal"]], width=0.55)
    ax_left.set_title("Catalog Price Tiers (NumPy Bins)", fontsize=10.5, fontweight="bold", color=PALETTE["charcoal"], pad=10)
    ax_left.set_ylabel("Products", fontsize=8.5, color=PALETTE["muted"])
    ax_left.tick_params(axis="x", rotation=15)
    ax_left.grid(axis="y", linestyle="--", alpha=0.5, color=PALETTE["grid"])
    ax_left.set_axisbelow(True)
    ax_left.set_ylim(0, max(5, (max(tier_counts) if tier_counts else 5) + 4))
    for bar, val in zip(tier_bars, tier_counts):
        ax_left.text(bar.get_x() + bar.get_width() / 2, val + 0.4, str(val), ha="center", va="bottom", fontsize=8, fontweight="bold", color=PALETTE["charcoal"])

    short_names = [c["name"].split("&")[0].strip() for c in categories]
    stock_vals = [c["stockValue"] for c in categories]
    val_bars = ax_right.bar(short_names, stock_vals, color=PALETTE["sage"], width=0.55)
    ax_right.set_title("Inventory Valuation by Category (INR)", fontsize=10.5, fontweight="bold", color=PALETTE["charcoal"], pad=10)
    ax_right.tick_params(axis="x", rotation=20)
    ax_right.grid(axis="y", linestyle="--", alpha=0.5, color=PALETTE["grid"])
    ax_right.set_axisbelow(True)
    max_sv = max(stock_vals) if stock_vals else 100
    ax_right.set_ylim(0, max(100, max_sv * 1.2))
    for bar, val in zip(val_bars, stock_vals):
        ax_right.text(bar.get_x() + bar.get_width() / 2, val + max_sv * 0.02, f"Rs.{val // 1000}k", ha="center", va="bottom", fontsize=7.5, color=PALETTE["forest"], fontweight="bold")

    fig2.tight_layout(pad=1.8)
    inventory_png = _fig_to_base64_png(fig2)

    # 3. Plotly interactive JSON specs
    plotly_category_fig = go.Figure(
        data=[
            go.Bar(
                x=[c["name"] for c in categories],
                y=[c["revenue"] for c in categories],
                marker_color=PALETTE["forest"],
                name="Revenue (₹)",
            )
        ]
    )
    plotly_category_fig.update_layout(
        title="Aakaar Category Revenue (Interactive Spec)",
        paper_bgcolor=PALETTE["bg"],
        plot_bgcolor=PALETTE["card"],
    )

    return {
        "summary": summary,
        "charts": {
            "categoryRevenuePng": category_png,
            "inventoryDistributionPng": inventory_png,
            "categoryRevenuePlotly": json.loads(plotly_category_fig.to_json()),
        },
    }


def export_dataset_csv(db: Session, dataset: str) -> tuple[str, str]:
    """Generate cleaned CSV exports using Pandas for Orders, Products, or Customers."""
    frames = build_dataframes(db)
    mapping = {
        "orders": ("aakaar_orders_analytics.csv", frames["orders"]),
        "products": ("aakaar_products_catalog.csv", frames["products"]),
        "customers": ("aakaar_customers_rfm.csv", frames["customers"]),
    }
    if dataset not in mapping:
        raise ValueError(f"Unsupported dataset '{dataset}'. Choose orders, products, or customers.")
    filename, df = mapping[dataset]
    return filename, df.to_csv(index=False)
