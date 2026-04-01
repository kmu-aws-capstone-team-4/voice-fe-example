import { useState, useEffect } from 'react';
import { authApi, SignInRequest, SignUpRequest } from '../services/api';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isEmailConfirmed: boolean;
  isProfileCompleted: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    accessToken: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    isAuthenticated: false,
    isLoading: true,
    isEmailConfirmed: false,
    isProfileCompleted: false,
  });

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        const isValid = await authApi.verify(token);
        if (isValid) {
          // Get user info
          try {
            const userInfo = await authApi.me(token);
            setAuthState((prev) => ({
              ...prev,
              isAuthenticated: true,
              isLoading: false,
              isEmailConfirmed: userInfo.isEmailConfirmed,
              isProfileCompleted: userInfo.isProfileCompleted,
            }));
          } catch {
            setAuthState((prev) => ({
              ...prev,
              isAuthenticated: false,
              isLoading: false,
            }));
          }
        } else {
          setAuthState((prev) => ({
            ...prev,
            isAuthenticated: false,
            isLoading: false,
          }));
        }
      } else {
        setAuthState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    verifyToken();
  }, []); // Only run once on mount

  const signUp = async (credentials: SignUpRequest) => {
    try {
      const response = await authApi.signUp(credentials);
      console.log('Sign up response:', response);
      localStorage.setItem('accessToken', response.access);
      localStorage.setItem('refreshToken', response.refresh);
      setAuthState({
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
  };

  const signIn = async (credentials: SignInRequest) => {
    try {
      const response = await authApi.signIn(credentials);
      console.log('Sign in response:', response);
      localStorage.setItem('accessToken', response.access);
      localStorage.setItem('refreshToken', response.refresh);
      setAuthState({
        accessToken: response.access,
        refreshToken: response.refresh,
        isAuthenticated: true,
        isLoading: false,
        isEmailConfirmed: response.isEmailConfirmed,
        isProfileCompleted: response.isProfileCompleted,
      });
      console.log('Auth state updated, isAuthenticated:', true);
      return { success: true };
    } catch (error: any) {
      console.error('Sign in failed:', error);
      const errorMessage = error.response?.data?.detail || 'Sign in failed';
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    if (authState.refreshToken) {
      try {
        await authApi.signOut(authState.refreshToken);
      } catch (error) {
        console.error('Sign out failed:', error);
      }
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setAuthState({
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      isEmailConfirmed: false,
      isProfileCompleted: false,
    });
  };

  const refreshAccessToken = async () => {
    if (!authState.refreshToken) {
      logout();
      return false;
    }

    try {
      const response = await authApi.refresh(authState.refreshToken);
      localStorage.setItem('accessToken', response.access);
      setAuthState((prev) => ({
        ...prev,
        accessToken: response.access,
        isAuthenticated: true,
      }));
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      return false;
    }
  };

  return {
    ...authState,
    signUp,
    signIn,
    logout,
    refreshAccessToken,
  };
};
