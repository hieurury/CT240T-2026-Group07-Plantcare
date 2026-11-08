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
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
