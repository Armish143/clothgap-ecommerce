import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Send the login token with every request.
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Turns any axios error into a short message that can be shown to the user.
export const errorMessage = (err) =>
  err?.response?.data?.message || (err?.request ? 'Cannot reach the server. Is the backend running?' : err?.message) || 'Something went wrong';

// ---------- Auth ----------
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const getMe = () => API.get('/auth/me');

// ---------- Products ----------
export const fetchProducts = (params) => API.get('/products', { params });
export const fetchProduct = (idOrSlug) => API.get(`/products/${idOrSlug}`);
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// ---------- Categories ----------
export const fetchCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// ---------- Orders ----------
export const createOrder = (data) => API.post('/orders', data);
export const fetchMyOrders = () => API.get('/orders/mine');
export const fetchOrder = (id) => API.get(`/orders/${id}`);
export const fetchOrders = () => API.get('/orders');
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });
export const deleteOrder = (id) => API.delete(`/orders/${id}`);

// ---------- Reviews ----------
export const fetchProductReviews = (productId) => API.get(`/reviews/product/${productId}`);
export const createReview = (productId, data) => API.post(`/reviews/product/${productId}`, data);
export const fetchReviews = () => API.get('/reviews');
export const updateReviewStatus = (id, status) => API.put(`/reviews/${id}/status`, { status });
export const deleteReview = (id) => API.delete(`/reviews/${id}`);

// ---------- Coupons ----------
export const validateCoupon = (code, subtotal) => API.post('/coupons/validate', { code, subtotal });
export const fetchCoupons = () => API.get('/coupons');
export const createCoupon = (data) => API.post('/coupons', data);
export const updateCoupon = (id, data) => API.put(`/coupons/${id}`, data);
export const deleteCoupon = (id) => API.delete(`/coupons/${id}`);

// ---------- Users ----------
export const fetchUsers = () => API.get('/users');
export const updateUserRole = (id, role) => API.put(`/users/${id}/role`, { role });
export const deleteUser = (id) => API.delete(`/users/${id}`);

// ---------- Reports & settings ----------
export const fetchStats = () => API.get('/reports/stats');
export const fetchSettings = () => API.get('/settings');
export const updateSettings = (data) => API.put('/settings', data);

export default API;
