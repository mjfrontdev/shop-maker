import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Optionally redirect to login
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
};

// Stores API
export const storesApi = {
  create: (data: any) => api.post('/stores', data),
  getBySlug: (slug: string) => api.get(`/stores/${slug}`),
  getMyStores: () => api.get('/stores/my-stores'),
  getStats: (storeId: string) => api.get(`/stores/${storeId}/stats`),
  update: (id: string, data: any) => api.put(`/stores/${id}`, data),
  delete: (id: string) => api.delete(`/stores/${id}`),
};

// Products API
export const productsApi = {
  create: (data: any) => api.post('/products', data),
  getByStore: (storeSlug: string) => api.get(`/products?store=${storeSlug}`),
  getByStoreId: (storeId: string) => api.get(`/products/by-store/${storeId}`),
  getById: (id: string) => api.get(`/products/${id}`),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  toggleActive: (id: string) => api.patch(`/products/${id}/toggle-active`),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Orders API
export const ordersApi = {
  create: (data: any) => api.post('/orders', data),
  getByStore: (storeSlug: string) => api.get(`/orders?store=${storeSlug}`),
  getByStoreId: (storeId: string) => api.get(`/orders/by-store/${storeId}`),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, status: string) => api.patch(`/orders/${id}/status`, { status }),
  mockPayment: (id: string) => api.post(`/orders/${id}/pay`),
};

// Analytics API
export const analyticsApi = {
  track: (data: { storeSlug: string; path: string; referrer?: string }) =>
    api.post('/analytics/track', data),
  getOverview: (storeId: string) => api.get(`/analytics/${storeId}/overview`),
  getDailyStats: (storeId: string, days?: number) =>
    api.get(`/analytics/${storeId}/daily${days ? `?days=${days}` : ''}`),
  getTopProducts: (storeId: string, limit?: number) =>
    api.get(`/analytics/${storeId}/top-products${limit ? `?limit=${limit}` : ''}`),
  getRecentOrders: (storeId: string, limit?: number) =>
    api.get(`/analytics/${storeId}/recent-orders${limit ? `?limit=${limit}` : ''}`),
};

// Billing API
export const billingApi = {
  getPlans: () => api.get('/plans'),
  getPlanById: (id: string) => api.get(`/plans/${id}`),
  getSubscription: () => api.get('/subscription'),
  getLimits: () => api.get('/subscription/limits'),
  upgradePlan: (planId: string) => api.post('/subscription/upgrade', { planId }),
  getPaymentHistory: () => api.get('/billing/history'),
};

// Content API - Pages
export const pagesApi = {
  create: (data: any) => api.post('/pages', data),
  getByStoreId: (storeId: string) => api.get(`/pages/store/${storeId}`),
  getPublic: (storeSlug: string, pageSlug: string) =>
    api.get(`/pages/public/${storeSlug}/${pageSlug}`),
  getById: (id: string) => api.get(`/pages/${id}`),
  update: (id: string, data: any) => api.put(`/pages/${id}`, data),
  delete: (id: string) => api.delete(`/pages/${id}`),
};

// Content API - Blog
export const blogApi = {
  create: (data: any) => api.post('/blog', data),
  getByStoreId: (storeId: string, publishedOnly?: boolean) =>
    api.get(`/blog/store/${storeId}${publishedOnly ? '?published=true' : ''}`),
  getPublic: (storeSlug: string, postSlug: string) =>
    api.get(`/blog/public/${storeSlug}/${postSlug}`),
  getById: (id: string) => api.get(`/blog/${id}`),
  update: (id: string, data: any) => api.put(`/blog/${id}`, data),
  delete: (id: string) => api.delete(`/blog/${id}`),
};

// Content API - FAQs
export const faqsApi = {
  create: (data: any) => api.post('/faqs', data),
  getByStoreId: (storeId: string, activeOnly?: boolean) =>
    api.get(`/faqs/store/${storeId}${activeOnly ? '?active=true' : ''}`),
  update: (id: string, data: any) => api.put(`/faqs/${id}`, data),
  delete: (id: string) => api.delete(`/faqs/${id}`),
};

// Content API - Banners
export const bannersApi = {
  create: (data: any) => api.post('/banners', data),
  getByStoreId: (storeId: string, activeOnly?: boolean) =>
    api.get(`/banners/store/${storeId}${activeOnly ? '?active=true' : ''}`),
  getPublic: (storeSlug: string) => api.get(`/banners/public/${storeSlug}`),
  update: (id: string, data: any) => api.put(`/banners/${id}`, data),
  delete: (id: string) => api.delete(`/banners/${id}`),
};

// Team API
export const teamApi = {
  getMembers: (storeId: string) => api.get(`/team/${storeId}`),
  addMember: (data: { storeId: string; email: string; role: string }) =>
    api.post('/team', data),
  updateMember: (memberId: string, data: { role: string }) =>
    api.put(`/team/${memberId}`, data),
  removeMember: (memberId: string) => api.delete(`/team/${memberId}`),
};
