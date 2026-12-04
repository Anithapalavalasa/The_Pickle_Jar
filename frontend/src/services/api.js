import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  filterFallbackProducts,
} from '../data/catalogFallback';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getCustomerToken() {
  return localStorage.getItem('rr_customer_token');
}

export function setCustomerToken(token) {
  if (token) {
    localStorage.setItem('rr_customer_token', token);
  } else {
    localStorage.removeItem('rr_customer_token');
  }
}

export function getAdminToken() {
  return localStorage.getItem('rr_admin_token');
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem('rr_admin_token', token);
  } else {
    localStorage.removeItem('rr_admin_token');
  }
}

async function request(path, { method = 'GET', body, token, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // Storefront & Public
  getStorefront: () => request('/storefront'),
  subscribeNewsletter: (email) => request('/storefront/newsletter', { method: 'POST', body: { email } }),
  submitContact: (payload) => request('/storefront/contact', { method: 'POST', body: payload }),

  // Products & Categories (uses live MySQL API first, gracefully falls back to catalog data if DB isn't connected yet)
  getCategories: async () => {
    try {
      const res = await request('/products/categories');
      if (Array.isArray(res?.categories) && res.categories.length > 0) {
        return res;
      }
    } catch {
      // Fallback below when DB is not connected yet
    }
    return { categories: FALLBACK_CATEGORIES };
  },
  getProducts: async (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    try {
      const res = await request(`/products${suffix}`);
      if (Array.isArray(res?.products)) {
        return res;
      }
    } catch {
      // Fallback below when DB is not connected yet
    }
    return { products: filterFallbackProducts(params), usingFallbackCatalog: true };
  },
  getProduct: async (slugOrId) => {
    try {
      const res = await request(`/products/${encodeURIComponent(slugOrId)}`);
      if (res?.product) return res;
    } catch {
      // Fallback below when DB is not connected yet
    }
    const found = FALLBACK_PRODUCTS.find(
      (p) => p.slug === slugOrId || String(p.id) === String(slugOrId)
    );
    if (!found) {
      throw new Error('Product not found.');
    }
    const relatedProducts = FALLBACK_PRODUCTS.filter(
      (p) => p.category_id === found.category_id && p.id !== found.id
    ).slice(0, 4);
    return {
      product: found,
      relatedProducts,
      reviews: [],
      usingFallbackCatalog: true,
    };
  },
  addReview: (productId, payload) =>
    request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: payload,
      token: getCustomerToken(),
    }),

  // Customer Auth & Account
  registerCustomer: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  loginCustomer: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getCustomerProfile: () => request('/auth/me', { token: getCustomerToken() }),
  updateCustomerProfile: (payload) =>
    request('/auth/me', { method: 'PUT', body: payload, token: getCustomerToken() }),
  addAddress: (payload) =>
    request('/auth/addresses', { method: 'POST', body: payload, token: getCustomerToken() }),
  deleteAddress: (id) =>
    request(`/auth/addresses/${id}`, { method: 'DELETE', token: getCustomerToken() }),

  // Cart sync for logged-in customer
  getDbCart: () => request('/storefront/cart', { token: getCustomerToken() }),
  syncDbCart: (items) =>
    request('/storefront/cart', { method: 'PUT', body: { items }, token: getCustomerToken() }),

  // Orders & Payments
  validateCoupon: (code, subtotal) =>
    request('/orders/validate-coupon', { method: 'POST', body: { code, subtotal } }),
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: payload, token: getCustomerToken() }),
  getMyOrders: () => request('/orders/my-orders', { token: getCustomerToken() }),
  trackOrder: (orderNumber, phone = '') => {
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    return request(`/orders/track/${encodeURIComponent(orderNumber)}${qs}`, {
      token: getCustomerToken(),
    });
  },
  getPaymentConfig: () => request('/payments/config'),
  verifyRazorpay: (payload) =>
    request('/payments/razorpay/verify', { method: 'POST', body: payload }),

  // Admin (strictly separated token)
  adminLogin: (payload) => request('/admin/auth/login', { method: 'POST', body: payload }),
  adminMe: () => request('/admin/auth/me', { token: getAdminToken() }),
  adminDashboard: () => request('/admin/dashboard', { token: getAdminToken() }),
  adminUploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/admin/upload', {
      method: 'POST',
      body: formData,
      isFormData: true,
      token: getAdminToken(),
    });
  },
  adminProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/admin/products${suffix}`, { token: getAdminToken() });
  },
  adminCreateProduct: (payload) =>
    request('/admin/products', { method: 'POST', body: payload, token: getAdminToken() }),
  adminUpdateProduct: (id, payload) =>
    request(`/admin/products/${id}`, { method: 'PUT', body: payload, token: getAdminToken() }),
  adminDeleteProduct: (id) =>
    request(`/admin/products/${id}`, { method: 'DELETE', token: getAdminToken() }),
  adminCategories: () => request('/admin/categories', { token: getAdminToken() }),
  adminSaveCategory: (payload) =>
    request('/admin/categories', { method: 'POST', body: payload, token: getAdminToken() }),
  adminDeleteCategory: (id) =>
    request(`/admin/categories/${id}`, { method: 'DELETE', token: getAdminToken() }),
  adminInventory: () => request('/admin/inventory', { token: getAdminToken() }),
  adminAdjustInventory: (variantId, payload) =>
    request(`/admin/inventory/${variantId}`, {
      method: 'PATCH',
      body: payload,
      token: getAdminToken(),
    }),
  adminWhatsApp: () => request('/admin/whatsapp', { token: getAdminToken() }),
  adminUpdateWhatsAppSettings: (payload) =>
    request('/admin/whatsapp/settings', {
      method: 'PUT',
      body: payload,
      token: getAdminToken(),
    }),
  adminRetryWhatsAppLog: (logId) =>
    request(`/admin/whatsapp/retry/${logId}`, {
      method: 'POST',
      token: getAdminToken(),
    }),
  adminOrders: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/admin/orders${suffix}`, { token: getAdminToken() });
  },
  adminUpdateOrderStatus: (id, payload) =>
    request(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: payload,
      token: getAdminToken(),
    }),
  adminCustomers: () => request('/admin/customers', { token: getAdminToken() }),
  adminCustomerOrders: (id) =>
    request(`/admin/customers/${id}/orders`, { token: getAdminToken() }),
  adminContent: () => request('/admin/content', { token: getAdminToken() }),
  adminUpdateSettings: (payload) =>
    request('/admin/settings', { method: 'PUT', body: payload, token: getAdminToken() }),
  adminSaveBanner: (payload) =>
    request('/admin/banners', { method: 'POST', body: payload, token: getAdminToken() }),
  adminDeleteBanner: (id) =>
    request(`/admin/banners/${id}`, { method: 'DELETE', token: getAdminToken() }),
  adminSaveTestimonial: (payload) =>
    request('/admin/testimonials', { method: 'POST', body: payload, token: getAdminToken() }),
  adminDeleteTestimonial: (id) =>
    request(`/admin/testimonials/${id}`, { method: 'DELETE', token: getAdminToken() }),
  adminSaveCoupon: (payload) =>
    request('/admin/coupons', { method: 'POST', body: payload, token: getAdminToken() }),
  adminDeleteCoupon: (id) =>
    request(`/admin/coupons/${id}`, { method: 'DELETE', token: getAdminToken() }),
  adminUpdateMessageStatus: (id, status) =>
    request(`/admin/messages/${id}`, {
      method: 'PATCH',
      body: { status },
      token: getAdminToken(),
    }),
};
