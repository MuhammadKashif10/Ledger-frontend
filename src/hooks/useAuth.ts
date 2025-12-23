import { useState, useEffect, useCallback } from 'react';
import { User, AuthState } from '@/types';
import { apiService } from '@/lib/api';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Check for existing session on mount
  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const userStr = localStorage.getItem(USER_KEY);
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        // Verify token is still valid by calling /auth/me
        verifyToken(token, user);
      } catch {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const verifyToken = async (token: string, cachedUser: User) => {
    try {
      const response = await apiService.get<{ data: { user: User } }>('/auth/me');
      if (response.success && response.data?.data?.user) {
        const user = response.data.data.user;
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        // Token invalid, clear storage
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    } catch (error) {
      // Token invalid or expired
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));
    
    try {
      console.log('Attempting login with:', { email });
      
      // Call the API directly using axios to have full control
      const response = await apiService.post<{ token: string; user: User }>('/auth/login', {
        email,
        password,
      });

      console.log('Login API response:', response);
      console.log('Response type check:', {
        hasSuccess: 'success' in response,
        success: response.success,
        hasData: 'data' in response,
        data: response.data
      });

      // Handle the response - apiService should return { success: boolean, data?: T }
      if (response.success && response.data) {
        const { token, user } = response.data;
        
        if (!token || !user) {
          console.error('Missing token or user in response.data');
          setAuthState(prev => ({ ...prev, isLoading: false }));
          return { success: false, error: 'Invalid response from server' };
        }
        
        console.log('✅ Token and user extracted successfully');
        console.log('Token (first 20 chars):', token.substring(0, 20) + '...');
        console.log('User:', { id: user.id, name: user.name, email: user.email });
        
        // Store in localStorage
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        
        // Update state
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
        
        console.log('✅ Login successful - token and user stored, state updated');
        return { success: true };
      } else {
        console.error('Login failed:', {
          success: response.success,
          error: response.error,
          hasData: !!response.data
        });
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error: any) {
      console.error('Login exception:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: error?.error || 'Login failed. Please check your credentials.' };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...updates };
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      setAuthState(prev => ({ ...prev, user: updatedUser }));
    }
  }, [authState.user]);

  return {
    ...authState,
    login,
    logout,
    updateUser,
  };
};
