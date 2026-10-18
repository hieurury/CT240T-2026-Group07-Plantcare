import { apiClient } from './apiClient';
import { authStore } from '../store/authStore';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/auth';

export const authService = {
  /**
   * Đăng nhập người dùng bằng email và password
   */
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    authStore.setLoading(true);
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      authStore.setAuth(response.data);
      return response.data;
    } finally {
      authStore.setLoading(false);
    }
  },

  /**
   * Đăng ký tài khoản người dùng mới
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    authStore.setLoading(true);
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', data);
      authStore.setAuth(response.data);
      return response.data;
    } finally {
      authStore.setLoading(false);
    }
  },

  /**
   * Đăng xuất: xóa token và phiên người dùng khỏi store & localStorage
   */
  logout: (): void => {
    authStore.clearAuth();
  },
};
