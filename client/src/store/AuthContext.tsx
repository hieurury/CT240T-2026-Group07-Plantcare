import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AuthResponse, AuthState, LoginRequest, RegisterRequest, User } from '../types/auth';
import { authStore, useAuthStore } from './authStore';
import { authService } from '../services/authService';

interface AuthContextType extends AuthState {
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (data: RegisterRequest) => Promise<AuthResponse>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const authState = useAuthStore();
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  useEffect(() => {
    // Lắng nghe sự kiện token hết hạn từ apiClient interceptor
    const handleUnauthorized = () => {
      setSessionExpiredNotice(true);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    setSessionExpiredNotice(false);
    return await authService.login(credentials);
  };

  const register = async (data: RegisterRequest): Promise<AuthResponse> => {
    setSessionExpiredNotice(false);
    return await authService.register(data);
  };

  const logout = () => {
    authService.logout();
  };

  const updateUser = (partialUser: Partial<User>) => {
    authStore.updateUser(partialUser);
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {sessionExpiredNotice && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-700 px-4 py-2 text-sm text-center flex items-center justify-center gap-2">
          <span>Phiên làm việc của bạn đã hết hạn. Vui lòng đăng nhập lại.</span>
          <button
            onClick={() => setSessionExpiredNotice(false)}
            className="underline text-xs font-semibold hover:opacity-80 ml-2"
          >
            Đóng
          </button>
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
