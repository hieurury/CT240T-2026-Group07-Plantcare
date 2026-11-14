export interface User {
  id?: number;
  email: string;
  fullName: string;
  role: string;
  phone?: string;
  avatar_url?: string;
  createdAt?: string;
}

export interface UserResponse {
  fullName: string;
  email: string;
  phone: string;
  avatar_url: string;
  role: string;
  userStatus: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  id?: number;
  userId?: number;
  email: string;
  fullName: string;
  role: string;
  token: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface GoogleAuthRequest {
  idToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
