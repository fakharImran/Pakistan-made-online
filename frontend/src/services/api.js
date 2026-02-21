import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Add session ID for guest cart
  const sessionId = localStorage.getItem('session_id');
  if (sessionId) {
    config.headers['X-Session-Id'] = sessionId;
  }

  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getUser: () => api.get('/auth/user'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  sendOtp: (data) => api.post('/auth/send-otp', data),
  verifyOtp: (data) => api.post('/auth/verify-otp', data),
};

// Category APIs
export const categoryAPI = {
  getAll: (params) => api.get('/categories', { params }),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
  getProducts: (slug, params) => api.get(`/categories/${slug}/products`, { params }),
};

// Product APIs
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  getFeatured: () => api.get('/products/featured'),
  getLatest: () => api.get('/products/latest'),
  getOnSale: () => api.get('/products/on-sale'),
  getRelated: (slug) => api.get(`/products/${slug}/related`),
  compare: (productIds) => api.post('/products/compare', { product_ids: productIds }),
};

// Cart APIs
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1) => api.post('/cart/add', { product_id: productId, quantity }),
  update: (id, quantity) => api.put(`/cart/${id}`, { quantity }),
  remove: (id) => api.delete(`/cart/${id}`),
  clear: () => api.delete('/cart'),
  merge: () => api.post('/cart/merge'),
};

// Wishlist APIs
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  toggle: (productId) => api.post('/wishlist/toggle', { product_id: productId }),
  check: (productId) => api.get(`/wishlist/check/${productId}`),
  remove: (productId) => api.delete(`/wishlist/${productId}`),
};

// Order APIs
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getByNumber: (orderNumber) => api.get(`/orders/${orderNumber}`),
  create: (data) => api.post('/orders', data),
  applyCoupon: (code, subtotal) => api.post('/coupons/validate', { code, subtotal }),
};

// Review APIs
export const reviewAPI = {
  getByProduct: (slug) => api.get(`/products/${slug}/reviews`),
  create: (slug, data) => api.post(`/products/${slug}/reviews`, data),
  getUserReview: (slug) => api.get(`/products/${slug}/my-review`),
};

// Payment APIs
export const paymentAPI = {
  initiateJazzCash: (orderNumber) => api.post(`/payments/${orderNumber}/jazzcash`),
  initiateEasyPaisa: (orderNumber) => api.post(`/payments/${orderNumber}/easypaisa`),
  checkStatus: (orderNumber) => api.get(`/payments/${orderNumber}/status`),
};

// Admin APIs
export const adminAPI = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Products
  getProducts: (params) => api.get('/admin/products', { params }),
  getProduct: (id) => api.get(`/admin/products/${id}`),
  createProduct: (data) => api.post('/admin/products', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  uploadProductImages: (id, formData) => api.post(`/admin/products/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteProductImage: (productId, imageId) => api.delete(`/admin/products/${productId}/images/${imageId}`),
  setPrimaryImage: (productId, imageId) => api.put(`/admin/products/${productId}/images/${imageId}/primary`),

  // Categories
  getCategories: (params) => api.get('/admin/categories', { params }),
  getCategory: (id) => api.get(`/admin/categories/${id}`),
  createCategory: (data) => api.post('/admin/categories', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),

  // Orders
  getOrders: (params) => api.get('/admin/orders', { params }),
  getOrder: (id) => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  updatePaymentStatus: (id, status) => api.put(`/admin/orders/${id}/payment-status`, { payment_status: status }),
  addOrderNote: (id, note) => api.put(`/admin/orders/${id}/note`, { note }),
  getOrderStats: (params) => api.get('/admin/orders/statistics', { params }),

  // Customers
  getCustomers: (params) => api.get('/admin/customers', { params }),
  getCustomer: (id) => api.get(`/admin/customers/${id}`),
  updateCustomer: (id, data) => api.put(`/admin/customers/${id}`, data),
  toggleCustomerStatus: (id) => api.put(`/admin/customers/${id}/toggle-status`),

  // Coupons
  getCoupons: (params) => api.get('/admin/coupons', { params }),
  getCoupon: (id) => api.get(`/admin/coupons/${id}`),
  createCoupon: (data) => api.post('/admin/coupons', data),
  updateCoupon: (id, data) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),
  toggleCouponStatus: (id) => api.put(`/admin/coupons/${id}/toggle-status`),

  // Reviews
  getReviews: (params) => api.get('/admin/reviews', { params }),
  approveReview: (id) => api.put(`/admin/reviews/${id}/approve`),
  rejectReview: (id) => api.put(`/admin/reviews/${id}/reject`),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),

  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (settings) => api.put('/admin/settings', { settings }),
  getPaymentSettings: () => api.get('/admin/settings/payment'),
  updatePaymentSettings: (data) => api.put('/admin/settings/payment', data),
  getStoreSettings: () => api.get('/admin/settings/store'),
  updateStoreSettings: (data) => api.put('/admin/settings/store', data),
};

export default api;
