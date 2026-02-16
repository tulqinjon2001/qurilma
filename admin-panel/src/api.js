const API = '/api';
const API_BASE = import.meta.env.VITE_API_URL || '';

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

export const auth = {
  login: (body) => api('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me'),
  sendEmailCode: (newEmail) =>
    api('/auth/send-email-code', { method: 'POST', body: JSON.stringify({ new_email: newEmail }) }),
  updateEmail: (newEmail, code) =>
    api('/auth/update-email', { method: 'PUT', body: JSON.stringify({ new_email: newEmail, code }) }),
  updatePassword: (currentPassword, newPassword) =>
    api('/auth/update-password', {
      method: 'PUT',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }),
};

export const upload = {
  images: async (files) => {
    const form = new FormData();
    [...files].forEach((f) => form.append('images', f));
    const token = localStorage.getItem('token');
    let res;
    try {
      res = await fetch(API_BASE + '/api/upload/multiple', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
    } catch (e) {
      throw new Error('Serverga ulanishda xato. Backend (port 5000) ishlayaptimi?');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || res.statusText || 'Yuklash xato');
    return data.urls || [];
  },
  image: async (file) => {
    const form = new FormData();
    form.append('image', file);
    const token = localStorage.getItem('token');
    let res;
    try {
      res = await fetch(API_BASE + '/api/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
    } catch (e) {
      throw new Error('Serverga ulanishda xato. Backend (port 5000) ishlayaptimi?');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || res.statusText || 'Yuklash xato');
    if (data.error) throw new Error(data.error);
    return data.url;
  },
};

export const products = {
  list: () => api('/products'),
  create: (body) => api('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => api(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => api(`/products/${id}`, { method: 'DELETE' }),
};

export const admin = {
  orders: () => api('/admin/orders'),
  customers: () => api('/admin/customers'),
  orderStatus: (id, status) =>
    api(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  settings: () => api('/admin/settings'),
  updateSettings: (body) => api('/admin/settings', { method: 'PUT', body: JSON.stringify(body) }),
};
