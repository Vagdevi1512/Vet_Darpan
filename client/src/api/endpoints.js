import client from './axiosClient';

export const authApi = {
  register: (payload) => client.post('/auth/register', payload),
  verifyRegister: (payload) => client.post('/auth/register/verify', payload),
  resendOtp: (payload) => client.post('/auth/resend-otp', payload),
  login: (payload) => client.post('/auth/login', payload),
  googleDemo: (payload) => client.post('/auth/google-demo', payload),
  logout: () => client.post('/auth/logout'),
  refresh: () => client.post('/auth/refresh'),
  forgotPassword: (payload) => client.post('/auth/forgot-password', payload),
  forgotPasswordVerify: (payload) => client.post('/auth/forgot-password/verify', payload),
  resetPassword: (payload) => client.post('/auth/reset-password', payload),
};

export const usersApi = {
  me: () => client.get('/users/me'),
  updateMe: (payload) => client.put('/users/me', payload),
  list: (params) => client.get('/users', { params }),
  setRole: (mobile, role) => client.patch(`/users/${mobile}/role`, { role }),
  deactivate: (mobile) => client.patch(`/users/${mobile}/deactivate`),
  reactivate: (mobile) => client.patch(`/users/${mobile}/reactivate`),
};

export const breedsApi = {
  list: () => client.get('/breeds'),
};

export const nutrientsApi = {
  expectedYield: (payload) => client.post('/nutrients/expected-yield', payload),
  requirements: (payload) => client.post('/nutrients/requirements', payload),
  gap: (payload) => client.post('/nutrients/gap', payload),
};

export const ingredientsApi = {
  list: (params) => client.get('/ingredients', { params }),
  get: (id) => client.get(`/ingredients/${id}`),
  create: (payload) => client.post('/ingredients', payload),
  update: (id, payload) => client.put(`/ingredients/${id}`, payload),
  deactivate: (id) => client.patch(`/ingredients/${id}/deactivate`),
  prices: (id) => client.get(`/ingredients/${id}/prices`),
  upsertPrice: (id, payload) => client.put(`/ingredients/${id}/prices`, payload),
};

export const cropsApi = {
  list: (params) => client.get('/crops', { params }),
  get: (id) => client.get(`/crops/${id}`),
  create: (payload) => client.post('/crops', payload),
  update: (id, payload) => client.put(`/crops/${id}`, payload),
  deactivate: (id) => client.patch(`/crops/${id}/deactivate`),
  recommend: (payload) => client.post('/crops/recommend', payload),
};

export const cropPlansApi = {
  create: (payload) => client.post('/crop-plans', payload),
  list: (params) => client.get('/crop-plans', { params }),
  get: (id) => client.get(`/crop-plans/${id}`),
  exportUrl: (id) => `/api/v1/crop-plans/${id}/export`,
};

export const feedPlansApi = {
  optimize: (payload) => client.post('/feed-plans/optimize', payload),
  save: (payload) => client.post('/feed-plans', payload),
  list: (params) => client.get('/feed-plans', { params }),
  get: (id) => client.get(`/feed-plans/${id}`),
  exportUrl: (id) => `/api/v1/feed-plans/${id}/export`,
  remove: (id) => client.delete(`/feed-plans/${id}`),
};

export const analyticsApi = {
  dashboard: (params) => client.get('/analytics/dashboard', { params }),
  exportUrl: (params) => {
    const qs = new URLSearchParams(params).toString();
    return `/api/v1/analytics/export?${qs}`;
  },
};
