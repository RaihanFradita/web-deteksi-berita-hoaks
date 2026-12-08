import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    const msg =
      error.response?.data?.message ||
      error.message ||
      'Terjadi kesalahan koneksi ke server API.';
    return Promise.reject(new Error(msg));
  }
);

// Auth
export const loginUser = (payload) => apiClient.post('/auth/login', payload).then((r) => r.data);
export const registerUser = (payload) => apiClient.post('/auth/register', payload).then((r) => r.data);
export const getMe = () => apiClient.get('/auth/me').then((r) => r.data);

// Deteksi & Riwayat User
export const detectNews = (teks_berita, metode_input = 'teks') =>
  apiClient.post('/detect', { teks_berita, metode_input }).then((r) => r.data);

export const getUserHistory = (idPengguna) =>
  apiClient.get(`/history/${idPengguna}`).then((r) => r.data);

// Admin
export const getAdminEvaluation = () => apiClient.get('/admin/evaluate').then((r) => r.data);
export const retrainModel = () => apiClient.post('/admin/retrain').then((r) => r.data);

export const getAdminDataset = (params = {}) =>
  apiClient.get('/admin/dataset', { params }).then((r) => r.data);
export const addAdminDataset = (payload) =>
  apiClient.post('/admin/dataset', payload).then((r) => r.data);
export const deleteAdminDataset = (id) =>
  apiClient.delete(`/admin/dataset/${id}`).then((r) => r.data);

export const getAdminHistory = () => apiClient.get('/admin/history').then((r) => r.data);
export const deleteAdminHistory = (idDeteksi) =>
  apiClient.delete(`/admin/history/${idDeteksi}`).then((r) => r.data);

export const getAdminUsers = (params = {}) =>
  apiClient.get('/admin/users', { params }).then((r) => r.data);
export const createAdminUser = (payload) =>
  apiClient.post('/admin/users', payload).then((r) => r.data);
export const updateAdminUserRole = (idPengguna, role) =>
  apiClient.patch(`/admin/users/${idPengguna}/role`, { role }).then((r) => r.data);
export const deleteAdminUser = (idPengguna) =>
  apiClient.delete(`/admin/users/${idPengguna}`).then((r) => r.data);

export default apiClient;
