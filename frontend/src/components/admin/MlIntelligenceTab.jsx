import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  LineChart,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { formatINR } from '../../utils/currency';

export default function MlIntelligenceTab({ orders, products, onReauth }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMl = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await apiClient.adminMlOverview();
      setData(payload);
    } catch (err) {
      setError(err.message || 'Unable to execute Scikit-learn ML pipeline');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMl();
  }, [loadMl, orders.length, products.length]);

  if (loading && !data) {
    return (
      <div className="rounded-3xl border border-ivory-border bg-white/80 p-10 text-center shadow-card">
        <p className="font-serif text-xl text-charcoal">
          Training Scikit-learn K-Means, LinearRegression & TF-IDF models...
        </p>
        <p className="mt-2 text-xs text-charcoal-muted">
          Running live machine learning inference over PostgreSQL orders, customers, and catalog items.
        </p>
      </div>
    );
  }

  if (error && !data) {
    const needsAuth = /auth|401|credentials|admin/i.test(error);
    return (
      <div className="rounded-3xl border border-blush bg-white/80 p-8 shadow-card space-y-4">
        <p className="font-serif text-xl text-charcoal">ML Pipeline Unavailable</p>
        <p className="text-xs text-charcoal-muted">{error}</p>
        <div className="flex flex-wrap gap-3">
          {needsAuth && onReauth && (
            <button
              type="button"
              onClick={async () => {
                await onReauth();
                loadMl();
              }}
              className="btn-primary text-xs"
            >
              Sign In as Demo Admin & Retry
            </button>
          )}
          <button type="button" onClick={loadMl} className="btn-secondary text-xs">
            Retry ML Inference
          </button>
        </div>
      </div>
    );
  }

  const segmentation = data?.segmentation || {};
  const forecasting = data?.forecasting || {};
  const inventory = data?.inventoryIntelligence || {};
  const sampleRecs = data?.sampleRecommendations || {};
  const nextForecast = forecasting.forecast?.[0];

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-light/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest">
            <Brain className="h-3.5 w-3.5" />
            {data?.phase || 'Phase 7 · Scikit-learn ML'}
          </span>
          <h2 className="mt-2 font-serif text-2xl font-medium text-charcoal">
            Atelier Machine Learning Suite
          </h2>
          <p className="text-xs text-charcoal-muted">
            Live K-Means Customer Segmentation, LinearRegression Demand Forecasting, TF-IDF Recommendations & Smart Inventory Risk Scoring.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMl}
          disabled={loading}
          className="btn-primary inline-flex items-center gap-2 self-start px-5 py-2.5 text-xs lg:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Retraining Models...' : 'Retrain & Refresh ML'}
        </button>
      </div>

      {/* ML Overview Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Active Scikit-learn Modules</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-forest">
            {data?.modelsReady ?? 4} Models
          </p>
          <p className="mt-1 text-[11px] text-charcoal-muted">
            KMeans · LinearRegression · TF-IDF · Risk Scorer
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Customer Clusters (K-Means)</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-charcoal">
            k = {segmentation.k ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-sage-dark">
            {(segmentation.customers || []).length} buyers segmented via RFM
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Next-Period Revenue Forecast</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-forest">
            {formatINR(nextForecast?.predictedRevenue || 0)}
          </p>
          <p className="mt-1 text-[11px] text-charcoal-muted">
            Band {formatINR(nextForecast?.lowerBound || 0)} –{' '}
            {formatINR(nextForecast?.upperBound || 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card">
          <p className="text-xs text-charcoal-muted">Urgent Restock Alerts</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-blush-dark">
            {inventory.urgentCount ?? 0} Urgent
          </p>
          <p className="mt-1 text-[11px] text-charcoal-muted">
            {inventory.watchCount ?? 0} Restock Soon · {inventory.healthyCount ?? 0} Healthy
          </p>
        </div>
      </div>

      {/* Visualizations Row: K-Means Scatter + Demand Forecast */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-ivory-border bg-white/85 p-5 shadow-card lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 font-serif text-lg font-medium text-charcoal">
                <Users className="h-4 w-4 text-forest" />
                K-Means Customer Segmentation
              </h3>
              <p className="text-[11px] text-charcoal-muted">{segmentation.algorithm}</p>
            </div>
            <span className="rounded-full bg-ivory-dark px-2.5 py-0.5 text-[10px] font-medium text-charcoal-muted">
              StandardScaler + KMeans
            </span>
          </div>

          {segmentation.chartPng && (
            <img
              src={segmentation.chartPng}
              alt="K-Means customer clusters chart"
              className="w-full rounded-2xl border border-ivory-border"
            />
          )}

          <div className="grid gap-2.5 sm:grid-cols-3">
            {(segmentation.clusters || []).map((cl) => (
              <div
                key={cl.segment}
                className="rounded-2xl border border-ivory-border bg-ivory/60 p-3 text-xs"
              >
                <p className="font-semibold text-forest">{cl.segment}</p>
                <p className="mt-1 text-charcoal">
                  {cl.customersCount} buyer(s) ({cl.sharePct}%)
                </p>
                <p className="text-[11px] text-charcoal-muted">
                  Avg Spend {formatINR(Math.round(cl.avgMonetary))}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-ivory-border bg-white/85 p-5 shadow-card lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 font-serif text-lg font-medium text-charcoal">
                <LineChart className="h-4 w-4 text-forest" />
                Demand & Revenue Forecasting
              </h3>
              <p className="text-[11px] text-charcoal-muted">{forecasting.algorithm}</p>
            </div>
            <span className="rounded-full bg-ivory-dark px-2.5 py-0.5 text-[10px] font-medium text-charcoal-muted">
              Slope {forecasting.trendSlopePerPeriod >= 0 ? '+' : ''}
              {formatINR(Math.round(forecasting.trendSlopePerPeriod || 0))}
            </span>
          </div>

          {forecasting.chartPng && (
            <img
              src={forecasting.chartPng}
              alt="LinearRegression demand forecast chart"
              className="w-full rounded-2xl border border-ivory-border"
            />
          )}

          <div className="grid gap-2.5 sm:grid-cols-2">
            {(forecasting.forecast || []).map((f) => (
              <div
                key={f.period}
                className="flex items-center justify-between rounded-2xl border border-ivory-border bg-ivory/60 px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-charcoal">{f.period}</span>
                <span className="font-semibold text-forest">{formatINR(f.predictedRevenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Demand Projections & TF-IDF Sample */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-ivory-border bg-white/85 shadow-card lg:col-span-7">
          <div className="border-b border-ivory-border px-6 py-4">
            <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
              <TrendingUp className="h-4 w-4 text-forest" />
              Projected Monthly Category Demand
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory-dark/60 uppercase tracking-[0.1em] text-charcoal-muted">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Est. Monthly Units</th>
                  <th className="px-4 py-3 text-right">Projected Revenue</th>
                  <th className="px-5 py-3">Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {(forecasting.categoryForecasts || []).map((cf) => (
                  <tr key={cf.category}>
                    <td className="px-5 py-3 font-medium text-charcoal">{cf.category}</td>
                    <td className="px-4 py-3 text-right text-charcoal">
                      {cf.projectedMonthlyUnits} units
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-forest">
                      {formatINR(cf.projectedMonthlyRevenue)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          cf.growthSignal === 'High Growth'
                            ? 'bg-forest text-ivory'
                            : 'bg-sage-light/35 text-forest'
                        }`}
                      >
                        {cf.growthSignal}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border border-ivory-border bg-white/85 p-6 shadow-card lg:col-span-5 space-y-4">
          <div>
            <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
              <Sparkles className="h-4 w-4 text-forest" />
              TF-IDF Recommendation Engine
            </h3>
            <p className="text-[11px] text-charcoal-muted">
              Sample Cosine Similarity matches for{' '}
              <span className="font-medium text-charcoal">
                {sampleRecs.sourceProductName || 'Signature Bouquet'}
              </span>
            </p>
          </div>
          <div className="space-y-3">
            {(sampleRecs.recommendations || []).map((rec) => (
              <div
                key={rec.product.id}
                className="flex items-center gap-3 rounded-2xl border border-ivory-border bg-ivory/50 p-3 text-xs"
              >
                <img
                  src={rec.product.image}
                  alt={rec.product.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-charcoal">{rec.product.name}</p>
                  <p className="text-[11px] text-charcoal-muted">{rec.reason}</p>
                </div>
                <span className="rounded-full bg-forest px-2.5 py-1 text-[10px] font-semibold text-ivory">
                  {rec.similarityScore}% Match
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Smart Inventory Intelligence */}
      <div className="overflow-hidden rounded-3xl border border-ivory-border bg-white/85 shadow-card">
        <div className="border-b border-ivory-border px-6 py-4">
          <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-charcoal">
            <AlertTriangle className="h-4 w-4 text-blush-dark" />
            Smart Inventory Intelligence & Restock Batch Recommendations
          </h3>
          <p className="text-xs text-charcoal-muted">{inventory.algorithm}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory-dark/60 uppercase tracking-[0.1em] text-charcoal-muted">
              <tr>
                <th className="px-5 py-3">Handmade Arrangement</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-right">Cover Days</th>
                <th className="px-4 py-3 text-right">Risk Score</th>
                <th className="px-4 py-3 text-right">Suggested Restock</th>
                <th className="px-5 py-3">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {(inventory.recommendations || []).map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 font-medium text-charcoal">{item.name}</td>
                  <td className="px-4 py-3 text-charcoal-muted">{item.categoryLabel}</td>
                  <td className="px-4 py-3 text-right text-charcoal">{item.currentStock}</td>
                  <td className="px-4 py-3 text-right text-charcoal-muted">
                    ~{item.daysOfCover}d
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-charcoal">
                    {item.urgencyScore}/100
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-forest">
                    {item.suggestedRestockQty > 0 ? `+${item.suggestedRestockQty} units` : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        item.priority === 'Urgent Restock'
                          ? 'bg-blush text-charcoal'
                          : item.priority === 'Restock Soon'
                            ? 'bg-ivory-dark text-charcoal'
                            : 'bg-sage-light/35 text-forest'
                      }`}
                    >
                      {item.priority}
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
