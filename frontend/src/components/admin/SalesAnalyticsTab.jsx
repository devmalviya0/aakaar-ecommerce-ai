import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Download,
  MapPin,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { formatINR } from '../../utils/currency';

export default function SalesAnalyticsTab({ products, orders, showToast, onReauth }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState('');
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await apiClient.adminAnalyticsCharts();
      setData(payload);
    } catch (err) {
      setError(err.message || 'Unable to load Python analytics pipeline');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, orders.length, products.length]);

  const handleDownloadCsv = async (dataset) => {
    setDownloading(dataset);
    try {
      await apiClient.adminExportDatasetCsv(dataset);
      showToast(`Exported aakaar_${dataset}.csv from Pandas pipeline.`);
    } catch (err) {
      showToast(err.message || 'CSV export failed', 'neutral');
    } finally {
      setDownloading('');
    }
  };

  if (loading && !data) {
    return (
      <div className="rounded-3xl border border-ivory-border bg-white/80 p-10 text-center shadow-card">
        <p className="font-serif text-xl text-charcoal">
          Running Pandas, NumPy & Matplotlib pipeline...
        </p>
        <p className="mt-2 text-xs text-charcoal-muted">
          Aggregating live PostgreSQL orders, products, and customer cohorts.
        </p>
      </div>
    );
  }

  if (error && !data) {
    const needsAuth = /auth|401|credentials|admin/i.test(error);
    return (
      <div className="rounded-3xl border border-blush bg-white/80 p-8 shadow-card space-y-4">
        <p className="font-serif text-xl text-charcoal">Analytics Pipeline Unavailable</p>
        <p className="text-xs text-charcoal-muted">{error}</p>
        <div className="flex flex-wrap gap-3">
          {needsAuth && onReauth && (
            <button
              type="button"
              onClick={async () => {
                await onReauth();
                loadAnalytics();
              }}
              className="btn-primary text-xs"
            >
              Sign In as Demo Admin & Retry
            </button>
          )}
          <button type="button" onClick={loadAnalytics} className="btn-secondary text-xs">
            Retry Analytics Pipeline
          </button>
        </div>
      </div>
    );
  }

  const summary = data?.summary;
  const charts = data?.charts;
  const kpis = summary?.kpis || {};

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header & CSV Exports */}
      <div className="flex flex-col gap-4 rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-light/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest">
            <BarChart3 className="h-3.5 w-3.5" />
            Phase 6 · {summary?.pipelineEngine || 'Pandas + NumPy'}
          </span>
          <h2 className="mt-2 font-serif text-2xl font-medium text-charcoal">
            Sales Analytics & Data Collection Pipeline
          </h2>
          <p className="text-xs text-charcoal-muted">
            Computed directly from PostgreSQL tables using Pandas DataFrames, NumPy statistics, Matplotlib & Plotly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
          {['orders', 'products', 'customers'].map((ds) => (
            <button
              key={ds}
              type="button"
              disabled={downloading === ds}
              onClick={() => handleDownloadCsv(ds)}
              className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs capitalize"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading === ds ? 'Exporting...' : `${ds} CSV`}
            </button>
          ))}
        </div>
      </div>

      {/* NumPy Statistical KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Average Order Value (Mean)</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-forest">
            {formatINR(Math.round(kpis.averageOrderValue || 0))}
          </p>
          <p className="mt-1 text-[11px] text-charcoal-muted">
            Median {formatINR(Math.round(kpis.medianOrderValue || 0))} · P90{' '}
            {formatINR(Math.round(kpis.p90OrderValue || 0))}
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Total Revenue & Units</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-charcoal">
            {formatINR(kpis.totalRevenue || 0)}
          </p>
          <p className="mt-1 text-[11px] text-sage-dark">
            {kpis.totalUnitsSold || 0} bouquets/items across {kpis.totalOrders || 0} orders
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Catalog Inventory Valuation</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-forest">
            {formatINR(kpis.inventoryValuation || 0)}
          </p>
          <p className="mt-1 text-[11px] text-charcoal-muted">
            {kpis.totalStockUnits || 0} studio units · Avg price{' '}
            {formatINR(Math.round(kpis.avgCatalogPrice || 0))}
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Repeat Buyer Rate</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-charcoal">
            {kpis.repeatCustomerRate ?? 0}%
          </p>
          <p className="mt-1 text-[11px] text-sage-dark">
            Avg rating {kpis.avgCustomerRating ?? 5.0} ★ ({kpis.totalReviews || 0} stored reviews)
          </p>
        </div>
      </div>

      {/* Matplotlib Visual Charts */}
      {charts && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-ivory-border bg-white/85 p-5 shadow-card lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif text-lg font-medium text-charcoal">
                Category Revenue (Matplotlib Render)
              </h3>
              <span className="rounded-full bg-ivory-dark px-2.5 py-0.5 text-[10px] font-medium text-charcoal-muted">
                Python PNG
              </span>
            </div>
            <img
              src={charts.categoryRevenuePng}
              alt="Category revenue Matplotlib chart"
              className="w-full rounded-2xl border border-ivory-border"
            />
          </div>

          <div className="rounded-3xl border border-ivory-border bg-white/85 p-5 shadow-card lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif text-lg font-medium text-charcoal">
                Price Tiers & Stock Valuation (NumPy + Matplotlib)
              </h3>
              <span className="rounded-full bg-ivory-dark px-2.5 py-0.5 text-[10px] font-medium text-charcoal-muted">
                Python PNG
              </span>
            </div>
            <img
              src={charts.inventoryDistributionPng}
              alt="Inventory distribution Matplotlib chart"
              className="w-full rounded-2xl border border-ivory-border"
            />
          </div>
        </div>
      )}

      {/* Category Breakdown & Geography/Status */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-ivory-border bg-white/85 shadow-card lg:col-span-7">
          <div className="border-b border-ivory-border px-6 py-4">
            <h3 className="font-serif text-xl font-medium text-charcoal">
              Category Performance & Stock Matrix
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory-dark/60 uppercase tracking-[0.1em] text-charcoal-muted">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3 text-right">SKUs</th>
                  <th className="px-4 py-3 text-right">Units Sold</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                  <th className="px-5 py-3 text-right">Stock Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {(summary?.categoryBreakdown || []).map((cat) => (
                  <tr key={cat.slug}>
                    <td className="px-5 py-3 font-medium text-charcoal">
                      {cat.name}
                      <span className="ml-2 text-[10px] text-sage-dark">
                        ({cat.revenueSharePct}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-charcoal-muted">{cat.productCount}</td>
                    <td className="px-4 py-3 text-right text-charcoal">{cat.unitsSold}</td>
                    <td className="px-4 py-3 text-right font-semibold text-forest">
                      {formatINR(cat.revenue)}
                    </td>
                    <td className="px-5 py-3 text-right text-charcoal-muted">
                      {formatINR(cat.stockValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card">
            <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
              <MapPin className="h-4 w-4 text-forest" />
              Sales by City
            </h3>
            <div className="mt-4 space-y-3">
              {(summary?.cityBreakdown || []).map((c) => (
                <div
                  key={c.city}
                  className="flex items-center justify-between rounded-2xl border border-ivory-border bg-ivory/60 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-charcoal">{c.city}</p>
                    <p className="text-[11px] text-charcoal-muted">{c.ordersCount} order(s)</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-forest">{formatINR(c.revenue)}</p>
                    <p className="text-[11px] text-charcoal-muted">
                      Avg {formatINR(Math.round(c.avgOrderValue))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card">
            <h3 className="font-serif text-xl font-medium text-charcoal">Fulfillment Funnel</h3>
            <div className="mt-4 space-y-2.5">
              {(summary?.statusBreakdown || []).map((st) => (
                <div key={st.status} className="text-xs">
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-charcoal">{st.status}</span>
                    <span className="text-charcoal-muted">
                      {st.ordersCount} ({st.sharePct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-ivory-dark">
                    <div
                      className="h-full rounded-full bg-sage"
                      style={{ width: `${Math.max(4, st.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling & Low Stock + Customer RFM Table */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card lg:col-span-6">
          <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
            <TrendingUp className="h-4 w-4 text-forest" />
            Top Revenue Arrangements
          </h3>
          <div className="mt-4 space-y-3">
            {(summary?.topProducts || []).map((item) => (
              <div
                key={item.productId || item.name}
                className="flex items-center justify-between rounded-2xl border border-ivory-border bg-ivory/50 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-medium text-charcoal">{item.name}</p>
                  <p className="text-[11px] text-charcoal-muted">
                    {item.categoryLabel} · {item.unitsSold} sold · Stock {item.currentStock}
                  </p>
                </div>
                <span className="font-semibold text-forest">{formatINR(item.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card lg:col-span-6">
          <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
            <AlertTriangle className="h-4 w-4 text-blush-dark" />
            Reorder Watchlist (Low Stock ≤ 8)
          </h3>
          <div className="mt-4 space-y-2.5">
            {(summary?.lowStockWatchlist || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-ivory-border bg-ivory/50 px-4 py-2.5 text-xs"
              >
                <div>
                  <p className="font-medium text-charcoal">{item.name}</p>
                  <p className="text-[11px] text-charcoal-muted">
                    {item.categoryLabel} · {formatINR(item.price)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.severity === 'Critical'
                      ? 'bg-blush text-charcoal'
                      : 'bg-ivory-dark text-charcoal-muted'
                  }`}
                >
                  {item.stock} left ({item.severity})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RFM Cohort Table ready for Phase 7 K-Means */}
      <div className="overflow-hidden rounded-3xl border border-ivory-border bg-white/85 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-border px-6 py-4">
          <div>
            <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
              <Users className="h-4 w-4 text-forest" />
              Customer RFM Feature Table (Ready for Phase 7 K-Means ML)
            </h3>
            <p className="text-xs text-charcoal-muted">
              Cleaned Frequency & Monetary features generated in Pandas for upcoming Scikit-learn segmentation.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory-dark/60 uppercase tracking-[0.1em] text-charcoal-muted">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3 text-right">Orders (Frequency)</th>
                <th className="px-4 py-3 text-right">Avg Basket</th>
                <th className="px-4 py-3 text-right">Total Spend (Monetary)</th>
                <th className="px-5 py-3">Cohort Hint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {(summary?.rfmCustomers || []).map((cust) => (
                <tr key={cust.id}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-charcoal">{cust.name}</p>
                    <p className="text-[11px] text-charcoal-muted">{cust.email}</p>
                  </td>
                  <td className="px-4 py-3 text-charcoal-muted">{cust.city}</td>
                  <td className="px-4 py-3 text-right font-medium text-charcoal">
                    {cust.frequency}
                  </td>
                  <td className="px-4 py-3 text-right text-charcoal-muted">
                    {formatINR(Math.round(cust.avgOrderValue || 0))}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-forest">
                    {formatINR(cust.monetary)}
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-sage-light/25 px-2.5 py-0.5 text-[11px] font-medium text-forest">
                      {cust.segmentHint}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
