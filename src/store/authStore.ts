import { create } from 'zustand';
import { authApi, SignInRequest, SignUpRequest } from '../services/api';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isEmailConfirmed: boolean;
  isProfileCompleted: boolean;
  
  // Actions
  initialize: () => Promise<void>;
  signUp: (credentials: SignUpRequest) => Promise<{ success: boolean; error?: string }>;
  signIn: (credentials: SignInRequest) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: false,
  isLoading: true,
  isEmailConfirmed: false,
  isProfileCompleted: false,

  initialize: async () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      const isValid = await authApi.verify(token);
      if (isValid) {
        try {
          const userInfo = await authApi.me(token);
          set({
            isAuthenticated: true,
            isLoading: false,
            isEmailConfirmed: userInfo.isEmailConfirmed,
            isProfileCompleted: userInfo.isProfileCompleted,
          });
        } catch {
          set({ isAuthenticated: false, isLoading: false });
        }
      } else {
        set({ isAuthenticated: false, isLoading: false });
      }
    } else {
      set({ isLoading: false });
    }
  },

  signUp: async (credentials) => {
    try {
      const response = await authApi.signUp(credentials);
      console.log('Sign up response:', response);
      localStorage.setItem('accessToken', response.access);
      localStorage.setItem('refreshToken', response.refresh);
      set({
        accessToken: response.access,
        refreshToken: response.refresh,
        isAuthenticated: true,
        isLoading: false,
        isEmailConfirmed: response.isEmailConfirmed,
        isProfileCompleted: response.isProfileCompleted,
      });
      return { success: true };
    } catch (error: any) {
      console.error('Sign up failed:', error);
      const errorMessage = error.response?.data?.email?.[0] 
        || error.response?.data?.password1?.[0]
        || error.response?.data?.password2?.[0]
        || 'Sign up failed';
      return { success: false, error: errorMessage };
    }
  },

  signIn: async (credentials) => {
    try {
      const response = await authApi.signIn(credentials);
      console.log('Sign in response:', response);
      localStorage.setItem('accessToken', response.access);
      localStorage.setItem('refreshToken', response.refresh);
      set({
        accessToken: response.access,
        refreshToken: response.refresh,
        isAuthenticated: true,
        isLoading: false,
        isEmailConfirmed: response.isEmailConfirmed,
        isProfileCompleted: response.isProfileCompleted,
      });
      console.log('Auth store updated, isAuthenticated:', true);
      return { success: true };
    } catch (error: any) {
      console.error('Sign in failed:', error);
      const errorMessage = error.response?.data?.detail || 'Sign in failed';
      return { success: false, error: errorMessage };
    }
  },

  logout: async () => {
    const { refreshToken, accessToken } = get();
    if (refreshToken && accessToken) {
      try {
        await authApi.signOut(refreshToken, accessToken);
      } catch (error) {
        console.error('Sign out failed:', error);
      }
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      isEmailConfirmed: false,
      isProfileCompleted: false,
    });
  },

  refreshAccessToken: async () => {
    const { refreshToken, logout } = get();
    if (!refreshToken) {
      logout();
      return false;
    }

    try {
      const response = await authApi.refresh(refreshToken);
      localStorage.setItem('accessToken', response.access);
      set({
        accessToken: response.access,
        isAuthenticated: true,
      });
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      return false;
    }
  },
}));
