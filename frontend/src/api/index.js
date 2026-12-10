import api from './client.js';

function toQueryString(params) {
  if (!params) return '';
  if (typeof params === 'string') return params;
  if (typeof params === 'object') {
    const qs = new URLSearchParams(params).toString();
    return qs ? `?${qs}` : '';
  }
  return '';
}

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const workoutsAPI = {
  getAll: (params = '') => api.get(`/workouts${toQueryString(params)}`),
  getById: (id) => api.get(`/workouts/${id}`),
  create: (data) => api.post('/workouts', data),
  update: (id, data) => api.put(`/workouts/${id}`, data),
  delete: (id) => api.delete(`/workouts/${id}`),
  getStats: () => api.get('/workouts/stats/overview'),
};

export const exercisesAPI = {
  getAll: (params = '') => api.get(`/exercises${toQueryString(params)}`),
  getById: (id) => api.get(`/exercises/${id}`),
  createCustom: (data) => api.post('/exercises', data),
};

export const nutritionAPI = {
  getAll: (params = '') => api.get(`/nutrition${toQueryString(params)}`),
  getById: (id) => api.get(`/nutrition/${id}`),
  create: (data) => api.post('/nutrition', data),
  update: (id, data) => api.put(`/nutrition/${id}`, data),
  delete: (id) => api.delete(`/nutrition/${id}`),
  getDailySummary: (date) => api.get(`/nutrition/daily-summary?date=${date}`),
};

export const progressAPI = {
  getAll: (params = '') => api.get(`/progress${toQueryString(params)}`),
  getById: (id) => api.get(`/progress/${id}`),
  create: (data) => api.post('/progress', data),
  update: (id, data) => api.put(`/progress/${id}`, data),
  delete: (id) => api.delete(`/progress/${id}`),
  compare: (params) => api.get(`/progress/compare${toQueryString(params)}`),
};

export const goalsAPI = {
  getAll: () => api.get('/goals'),
  getById: (id) => api.get(`/goals/${id}`),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  delete: (id) => api.delete(`/goals/${id}`),
};

export const analyticsAPI = {
  getDashboard: (params = '') => api.get(`/analytics/dashboard${toQueryString(params)}`),
};

export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const remindersAPI = {
  getAll: () => api.get('/reminders'),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  delete: (id) => api.delete(`/reminders/${id}`),
};

export const reportsAPI = {
  getData: (params = '') => api.get(`/reports/data${toQueryString(params)}`),
};

export const supportAPI = {
  getTickets: () => api.get('/support'),
  createTicket: (data) => api.post('/support', data),
  addReply: (id, data) => api.post(`/support/${id}/reply`, data),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getDashboardStats: () => api.get('/admin/dashboard'),
  getUsers: (params = '') => api.get(`/admin/users${toQueryString(params)}`),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle-status`),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  updateRole: (id, data) => api.put(`/admin/users/${id}/role`, typeof data === 'string' ? { role: data } : data),
  updateUserRole: (id, data) => api.put(`/admin/users/${id}/role`, typeof data === 'string' ? { role: data } : data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getTickets: (params = '') => api.get(`/admin/support${toQueryString(params)}`),
  getSupportTickets: (params = '') => api.get(`/admin/support${toQueryString(params)}`),
  updateTicket: (id, data) => api.put(`/admin/support/${id}`, data),
  updateTicketStatus: (id, status) => api.put(`/admin/support/${id}`, typeof status === 'string' ? { status } : status),
  replyToTicket: (id, replyMessage) => api.put(`/admin/support/${id}`, { replyMessage }),
  getReports: () => api.get('/admin/reports'),
};
