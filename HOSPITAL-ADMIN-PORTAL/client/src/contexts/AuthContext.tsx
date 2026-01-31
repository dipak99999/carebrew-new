import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient, tokenManager, handleApiError, ApiResponse } from '@/lib/api-client';

// User type matching backend User entity
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roleId?: string;
  roleName?: string;
  permissions?: string[];
  phone?: string;
  avatar?: string;
  department?: string;
  designation?: string;
  status?: 'active' | 'inactive' | 'suspended';
  hospitalId?: string;
  // Hospital admin specific fields
  hospitalName?: string;
  hospitalEmail?: string;
  isHospitalAdmin?: boolean;
  type?: string;
}

// Auth context type
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (email: string) => Promise<{ message: string; otp?: string }>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => void;
  refetchUser: () => Promise<void>;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider props
interface AuthProviderProps {
  children: ReactNode;
}

// Auth provider component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch current user from token
  const fetchCurrentUser = async () => {
    const token = tokenManager.getAccessToken();

    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiClient.get<ApiResponse<User>>('/auth/me');
      const userData = response.data.data;
      // Ensure permissions is always an array
      if (userData) {
        userData.permissions = userData.permissions || [];
      }
      setUser(userData);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      tokenManager.clearTokens();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    try {
      const response = await apiClient.post<ApiResponse<{
        user: User;
        accessToken: string;
        refreshToken: string;
      }>>('/auth/login', { email, password });

      const { user, accessToken, refreshToken } = response.data.data;

      // Store tokens
      tokenManager.setTokens(accessToken, refreshToken);

      // Set user
      setUser(user);
    } catch (error) {
      const errorMessage = handleApiError(error);
      throw new Error(errorMessage);
    }
  };

  // Send OTP function
  const sendOtp = async (email: string): Promise<{ message: string; otp?: string }> => {
    try {
      const response = await apiClient.post<ApiResponse<{ message: string; otp?: string }>>('/auth/send-otp', { email });
      return response.data.data;
    } catch (error) {
      const errorMessage = handleApiError(error);
      throw new Error(errorMessage);
    }
  };

  // Verify OTP function
  const verifyOtp = async (email: string, otp: string) => {
    try {
      const response = await apiClient.post<ApiResponse<{
        user: User;
        accessToken: string;
        refreshToken: string;
      }>>('/auth/verify-otp', { email, otp });

      const { user: userData, accessToken, refreshToken } = response.data.data;

      // Ensure permissions is always an array
      if (userData) {
        userData.permissions = userData.permissions || [];
      }

      // Store tokens
      tokenManager.setTokens(accessToken, refreshToken);

      // Set user
      setUser(userData);
    } catch (error) {
      const errorMessage = handleApiError(error);
      throw new Error(errorMessage);
    }
  };

  // Logout function
  const logout = () => {
    tokenManager.clearTokens();
    setUser(null);
    window.location.href = '/login';
  };

  // Refetch user (useful after profile updates)
  const refetchUser = async () => {
    await fetchCurrentUser();
  };

  // Check authentication on mount
  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    sendOtp,
    verifyOtp,
    logout,
    refetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
