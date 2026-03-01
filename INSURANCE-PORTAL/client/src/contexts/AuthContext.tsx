import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { User } from '@/types';
import { authService } from '@/services/auth.service';
import { socketClient } from '@/lib/socket-client';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithOTP: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: any) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  // Check authentication status on mount
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        setIsLoading(false);
        return;
      }

      try {
        // Verify token and get user data
        const response = await authService.getMe();
        setUser(response.data);

        // Connect WebSocket
        socketClient.connect(accessToken, queryClient);
      } catch (error) {
        // Token invalid or expired
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [queryClient]);

  // Login with email and password
  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login(email, password);
      console.log('Login response:', response);

      // API returns { success: true, data: { accessToken, refreshToken, user } }
      const responseData = (response as any).data || response;
      const { user: userData, accessToken, refreshToken } = responseData;

      console.log('User data:', userData);
      console.log('Access token:', accessToken);

      if (!accessToken || !userData) {
        throw new Error('Invalid response from server');
      }

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Set user
      setUser(userData);

      // Connect WebSocket
      socketClient.connect(accessToken, queryClient);

      toast.success('Login successful!');

      // Force navigation after successful login
      window.location.href = '/';
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed');
      throw error;
    }
  };

  // Login with OTP
  const loginWithOTP = async (email: string, otp: string) => {
    try {
      const response = await authService.verifyOTP(email, otp);
      console.log('OTP login response:', response);

      // API returns { success: true, data: { accessToken, refreshToken, user } }
      const responseData = (response as any).data || response;
      const { user: userData, accessToken, refreshToken } = responseData;

      console.log('User data:', userData);
      console.log('Access token:', accessToken);

      if (!accessToken || !userData) {
        throw new Error('Invalid response from server');
      }

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Set user
      setUser(userData);

      // Connect WebSocket
      socketClient.connect(accessToken, queryClient);

      toast.success('Login successful!');

      // Force navigation after successful login
      window.location.href = '/';
    } catch (error: any) {
      console.error('OTP login error:', error);
      toast.error(error.message || 'OTP verification failed');
      throw error;
    }
  };

  // Register new user
  const register = async (data: any) => {
    try {
      const response = await authService.register(data);
      console.log('Register response:', response);

      // API returns { success: true, data: { accessToken, refreshToken, user } }
      const responseData = (response as any).data || response;
      const { user: userData, accessToken, refreshToken } = responseData;

      console.log('User data:', userData);
      console.log('Access token:', accessToken);

      if (!accessToken || !userData) {
        throw new Error('Invalid response from server');
      }

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Set user
      setUser(userData);

      // Connect WebSocket
      socketClient.connect(accessToken, queryClient);

      toast.success('Registration successful!');

      // Force navigation after successful registration
      window.location.href = '/';
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed');
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear tokens
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      // Clear user
      setUser(null);

      // Disconnect WebSocket
      socketClient.disconnect();

      // Clear React Query cache
      queryClient.clear();

      toast.success('Logged out successfully');
    }
  };

  // Refresh user data
  const refreshUser = async () => {
    try {
      const response = await authService.getMe();
      setUser(response.data);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    loginWithOTP,
    logout,
    register,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
