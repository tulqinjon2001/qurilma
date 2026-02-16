const API = '/api';

function getToken() {
  return localStorage.getItem('token');
}

export async function api(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

// Auth
export const auth = {
  register: (body) => api('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me'),
};

// Products
export const products = {
  list: () => api('/products'),
  get: (id) => api(`/products/${id}`),
  create: (body) => api('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => api(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => api(`/products/${id}`, { method: 'DELETE' }),
};

// Orders
export const orders = {
  create: (body) => api('/orders', { method: 'POST', body: JSON.stringify(body) }),
  my: () => api('/orders/my'),
  get: (id) => api(`/orders/${id}`),
};

// Admin
export const admin = {
  orders: () => api('/admin/orders'),
  orderStatus: (id, status) => api(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  settings: () => api('/admin/settings'),
  updateSettings: (body) => api('/admin/settings', { method: 'PUT', body: JSON.stringify(body) }),
};
