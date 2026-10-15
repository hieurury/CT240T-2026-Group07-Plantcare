import axios, { AxiosError } from 'axios';
import { authStore } from '../store/authStore';

// Lấy BASE_URL từ biến môi trường nếu có, fallback về backend Spring Boot cổng 8081
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Tự động đính kèm Token xác thực từ authStore
apiClient.interceptors.request.use(
  (config) => {
    const token = authStore.getToken();
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Xử lý tự động lỗi 401 Unauthorized / Token hết hạn
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<{ message?: string; error?: string; errorCode?: string }>) => {
    if (error.response?.status === 401) {
      // Token không hợp lệ hoặc đã hết hạn
      const hadToken = Boolean(authStore.getToken());
      if (hadToken) {
        authStore.clearAuth();
        // Thông báo ra event listener nếu các component cần phản hồi
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Trợ giúp trích xuất message lỗi từ backend trả về
 */
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === 'object') {
      if ('message' in data && typeof data.message === 'string') {
        return data.message;
      }
      if ('error' in data && typeof data.error === 'string') {
        return data.error;
      }
    }
    if (error.message) {
      return error.message;
    }
  }
  return 'Đã có lỗi xảy ra. Vui lòng thử lại sau.';
};
