import { useSyncExternalStore } from 'react';
import type { AuthResponse, AuthState, User } from '../types/auth';
import { decodeJwtPayload } from '../utils/token';

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user';

// Helper load initial state from localStorage
const getInitialState = (): AuthState => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    const userStr = localStorage.getItem(USER_KEY);
    const user: User | null = userStr ? JSON.parse(userStr) : null;

    // Nếu còn token hoặc refreshToken hợp lệ thì giữ phiên
    if (token || refreshToken) {
      if (user && !user.id && token) {
        const payload = decodeJwtPayload(token);
        const extractedId = (payload?.userId as number | undefined) || (payload?.id as number | undefined);
        if (extractedId) {
          user.id = Number(extractedId);
          localStorage.setItem(USER_KEY, JSON.stringify(user));
        }
      }
      return {
        user,
        token,
        refreshToken,
        isAuthenticated: Boolean(user && (token || refreshToken)),
        isLoading: false,
      };
    }
  } catch {
    // Ignore JSON error
  }

  return {
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: false,
  };
};

let currentState: AuthState = getInitialState();
const listeners = new Set<() => void>();

const notify = () => {
  listeners.forEach((listener) => listener());
};

export const authStore = {
  getState: (): AuthState => currentState,

  getToken: (): string | null => currentState.token,

  getRefreshToken: (): string | null => currentState.refreshToken,

  getUser: (): User | null => currentState.user,

  isAuthenticated: (): boolean => currentState.isAuthenticated,

  setToken: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
    currentState = {
      ...currentState,
      token,
      isAuthenticated: true,
    };
    notify();
  },

  setAuth: (authData: AuthResponse): void => {
    let userId = authData.id || authData.userId;
    if (!userId && authData.token) {
      const payload = decodeJwtPayload(authData.token);
      const extractedId = (payload?.userId as number | undefined) || (payload?.id as number | undefined);
      if (extractedId) {
        userId = Number(extractedId);
      }
    }

    const user: User = {
      id: userId,
      email: authData.email,
      fullName: authData.fullName,
      role: authData.role,
    };

    localStorage.setItem(TOKEN_KEY, authData.token);
    if (authData.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, authData.refreshToken);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    currentState = {
      user,
      token: authData.token,
      refreshToken: authData.refreshToken || currentState.refreshToken,
      isAuthenticated: true,
      isLoading: false,
    };

    notify();
  },

  updateUser: (partialUser: Partial<User>): void => {
    if (!currentState.user) return;

    const updatedUser: User = {
      ...currentState.user,
      ...partialUser,
    };

    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));

    currentState = {
      ...currentState,
      user: updatedUser,
    };

    notify();
  },

  clearAuth: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    currentState = {
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    };

    notify();
  },

  setLoading: (loading: boolean): void => {
    currentState = {
      ...currentState,
      isLoading: loading,
    };
    notify();
  },

  subscribe: (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/**
 * Hook to consume auth store inside React components with automatic re-renders
 */
export const useAuthStore = (): AuthState => {
  return useSyncExternalStore(authStore.subscribe, authStore.getState, authStore.getState);
};
