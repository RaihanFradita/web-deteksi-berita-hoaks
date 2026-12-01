import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 detik (mengakomodasi pemrosesan OCR gambar)
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor tangkap respon error
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customMessage = error.response?.data?.message || error.message || 'Terjadi kesalahan koneksi ke server API.';
    return Promise.reject(new Error(customMessage));
  }
);

/**
 * Deteksi berita berbasis input teks
 */
export async function detectNewsText(text) {
  const response = await apiClient.post('/detect/text', { text });
  return response.data;
}

/**
 * Deteksi berita berbasis unggahan gambar (OCR)
 */
export async function detectNewsImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await apiClient.post('/detect/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
}

/**
 * Mengambil metrik evaluasi model (Confusion matrix, akurasi, presisi, recall, F1)
 */
export async function getModelMetrics() {
  const response = await apiClient.get('/evaluate');
  return response.data;
}

/**
 * Mengambil daftar riwayat deteksi dari MySQL
 */
export async function fetchHistory({ page = 1, limit = 10, filter = 'all', search = '' } = {}) {
  const response = await apiClient.get('/history', {
    params: { page, limit, filter, search }
  });
  return response.data;
}

/**
 * Mengambil ringkasan statistik riwayat
 */
export async function fetchHistoryStats() {
  const response = await apiClient.get('/history/stats');
  return response.data;
}

/**
 * Menghapus satu item riwayat berdasarkan ID
 */
export async function removeHistoryItem(id) {
  const response = await apiClient.delete(`/history/${id}`);
  return response.data;
}

/**
 * Mengosongkan seluruh riwayat
 */
export async function removeAllHistory() {
  const response = await apiClient.delete('/history/all');
  return response.data;
}

export default {
  detectNewsText,
  detectNewsImage,
  getModelMetrics,
  fetchHistory,
  fetchHistoryStats,
  removeHistoryItem,
  removeAllHistory
};
