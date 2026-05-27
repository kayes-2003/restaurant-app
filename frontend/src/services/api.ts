
cat > /home/claude/restaurant-app/frontend/src/services/api.ts << 'TSEOF'
import axios from 'axios';
import { supabase } from './supabase';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({ baseURL: API_BASE });

// Attach Supabase JWT to every request
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

// Menu
export const menuApi = {
  getItems: (params?: Record<string, string>) => api.get('/menu', { params }),
  getItem: (id: string) => api.get(`/menu/${id}`),
  getCategories: () => api.get('/menu/categories'),
  create: (data: FormData | object) => api.post('/menu', data),
  update: (id: string, data: object) => api.put(`/menu/${id}`, data),
  delete: (id: string) => api.delete(`/menu/${id}`),
};

// Orders
export const orderApi = {
  list: () => api.get('/orders'),
  get: (id: string) => api.get(`/orders/${id}`),
  create: (data: object) => api.post('/orders', data),
  updateStatus: (id: string, status: string, estimatedTime?: number) =>
    api.patch(`/orders/${id}/status`, { status, estimated_time: estimatedTime }),
};

// Payments
export const paymentApi = {
  createSession: (orderId: string) => api.post('/payments/create-session', { orderId }),
};

// Banners
export const bannerApi = {
  getActive: () => api.get('/banners'),
  getAll: () => api.get('/banners/all'),
  create: (data: object) => api.post('/banners', data),
  update: (id: string, data: object) => api.put(`/banners/${id}`, data),
  delete: (id: string) => api.delete(`/banners/${id}`),
};

// Profile
export const profileApi = {
  get: () => api.get('/profile'),
  update: (data: object) => api.put('/profile', data),
  getFavorites: () => api.get('/profile/favorites'),
  toggleFavorite: (menuItemId: string) => api.post(`/profile/favorites/${menuItemId}`),
  getReviews: () => api.get('/profile/reviews'),
  createReview: (data: object) => api.post('/profile/reviews', data),
};

// Chat
export const chatApi = {
  sendMessage: (message: string, conversationHistory?: object[]) =>
    api.post('/chat/message', { message, conversationHistory }),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

export default api;
TSEOF

echo "services done"