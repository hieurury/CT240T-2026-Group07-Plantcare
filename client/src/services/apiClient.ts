import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { authStore } from '../store/authStore';
import type { AuthResponse } from '../types/auth';

// Lấy BASE_URL từ biến môi trường nếu có, fallback về backend Spring Boot cổng 8081
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request Interceptor: Tự động đính kèm Token xác thực từ authStore
apiClient.interceptors.request.use(
  (config) => {
    const token = authStore.getToken();
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    // Nếu dữ liệu là FormData, xóa Content-Type để browser/Axios tự sinh multipart boundary
    if (config.data instanceof FormData) {
      config.headers.delete('Content-Type');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Tránh refresh nhiều lần đồng thời
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response Interceptor: Tự động refresh token khi nhận lỗi 401 Unauthorized
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError<{ message?: string; error?: string; errorCode?: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Không can thiệp nếu là request login, register hoặc refresh-token
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/refresh-token') ||
      originalRequest?.url?.includes('/auth/google');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      const refreshToken = authStore.getRefreshToken();

      if (refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              if (originalRequest.headers) {
                originalRequest.headers.set('Authorization', `Bearer ${token}`);
              }
              return apiClient(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const res = await axios.post<AuthResponse>(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken,
          });

          const newAccessToken = res.data.token;
          authStore.setToken(newAccessToken);

          processQueue(null, newAccessToken);

          if (originalRequest.headers) {
            originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`);
          }
          return apiClient(originalRequest);
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          authStore.clearAuth();
          window.dispatchEvent(new CustomEvent('auth:unauthorized'));

          const pathname = window.location.pathname;
          if (!pathname.startsWith('/sign-in') && !pathname.startsWith('/sign-up')) {
            setTimeout(() => {
              if (!window.location.pathname.startsWith('/sign-in')) {
                const currentPath = window.location.pathname + window.location.search;
                window.location.href = `/sign-in?from=${encodeURIComponent(currentPath)}&expired=true`;
              }
            }, 150);
          }
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      } else {
        // Không có refresh token, kết thúc phiên
        authStore.clearAuth();
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));

        const pathname = window.location.pathname;
        if (!pathname.startsWith('/sign-in') && !pathname.startsWith('/sign-up')) {
          setTimeout(() => {
            if (!window.location.pathname.startsWith('/sign-in')) {
              const currentPath = window.location.pathname + window.location.search;
              window.location.href = `/sign-in?from=${encodeURIComponent(currentPath)}&expired=true`;
            }
          }, 150);
        }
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
        // Loại bỏ tiền tố tên trường nếu có dạng "fieldName: error message"
        const cleanMsg = data.message.replace(/^[a-zA-Z0-9_]+:\s*/, '');
        return cleanMsg;
      }
      if ('error' in data && typeof data.error === 'string') {
        const cleanErr = data.error.replace(/^[a-zA-Z0-9_]+:\s*/, '');
        return cleanErr;
      }
    }
    if (error.message) {
      return error.message;
    }
  }
  return 'Đã có lỗi xảy ra. Vui lòng thử lại sau.';
};
