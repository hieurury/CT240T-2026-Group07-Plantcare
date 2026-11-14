import { apiClient } from './apiClient';
import { authStore } from '../store/authStore';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  GoogleAuthRequest,
  ForgotPasswordRequest,
  VerifyOtpRequest,
  ResetPasswordRequest,
} from '../types/auth';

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
   * Đăng nhập / Đăng ký nhanh bằng tài khoản Google
   */
  loginWithGoogle: async (data: GoogleAuthRequest): Promise<AuthResponse> => {
    authStore.setLoading(true);
    try {
      const response = await apiClient.post<AuthResponse>('/auth/google', data);
      authStore.setAuth(response.data);
      return response.data;
    } finally {
      authStore.setLoading(false);
    }
  },

  /**
   * Quên mật khẩu: Gửi mã OTP xác nhận về Gmail
   */
  forgotPassword: async (data: ForgotPasswordRequest): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/auth/forgot-password', data);
    return response.data;
  },

  /**
   * Xác nhận mã OTP
   */
  verifyOtp: async (data: VerifyOtpRequest): Promise<{ valid: boolean; message: string }> => {
    const response = await apiClient.post<{ valid: boolean; message: string }>('/auth/verify-otp', data);
    return response.data;
  },

  /**
   * Đặt lại mật khẩu mới
   */
  resetPassword: async (data: ResetPasswordRequest): Promise<{ message: string }> => {
    const response = await apiClient.post<{ message: string }>('/auth/reset-password', data);
    return response.data;
  },

  /**
   * Đăng xuất: gửi request thu hồi token và xóa store & localStorage
   */
  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Bỏ qua lỗi mạng khi logout
    } finally {
      authStore.clearAuth();
    }
  },
};
