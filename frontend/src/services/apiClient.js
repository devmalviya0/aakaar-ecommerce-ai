const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = (rawBaseUrl === undefined ? 'http://127.0.0.1:8000' : rawBaseUrl).replace(
  /\/$/,
  ''
);
const TOKEN_KEY = 'aakaar_jwt_token';

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors in restricted modes
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (typeof data?.detail === 'string' && data.detail) ||
      (Array.isArray(data?.detail) && data.detail[0]?.msg) ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const apiClient = {
  getHealth: () => request('/api/health'),
  getCategories: () => request('/api/categories'),
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return request(`/api/products${qs ? `?${qs}` : ''}`);
  },
  getReviews: (limit = 12) => request(`/api/reviews?limit=${limit}`),
  getProductRecommendations: (slugOrId, limit = 3) =>
    request(`/api/products/${encodeURIComponent(slugOrId)}/recommendations?limit=${limit}`),
  addReview: (productId, payload) =>
    request(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/api/auth/me'),
  updateMe: (payload) =>
    request('/api/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),

  getPaymentConfig: () => request('/api/orders/payment-config'),
  createOrder: (payload) =>
    request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => request('/api/orders/my'),
  trackOrder: (reference) =>
    request(`/api/orders/track/${encodeURIComponent(reference)}`),

  adminOverview: () => request('/api/admin/overview'),
  adminCreateProduct: (payload) =>
    request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProduct: (productId, payload) =>
    request(`/api/admin/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (productId) =>
    request(`/api/admin/products/${productId}`, { method: 'DELETE' }),
  adminCreateCategory: (payload) =>
    request('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  adminListOrders: () => request('/api/admin/orders'),
  adminUpdateOrderStatus: (orderId, status) =>
    request(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminListCustomers: () => request('/api/admin/customers'),

  adminAnalyticsSummary: () => request('/api/admin/analytics/summary'),
  adminAnalyticsCharts: () => request('/api/admin/analytics/charts'),
  adminMlOverview: () => request('/api/admin/ml/overview'),
  adminExportDatasetCsv: async (dataset) => {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/api/admin/analytics/export/${dataset}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      throw new Error(`Export failed (${response.status})`);
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aakaar_${dataset}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
