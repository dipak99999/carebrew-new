import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AdminUser, AdminRole } from '@/types';
import { authService } from '@/services/auth.service';

interface AdminAuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sendOtp: (email: string) => Promise<{ message: string; otp?: string }>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (roles: AdminRole[]) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = authService.getStoredUser();
      const token = localStorage.getItem('accessToken');

      if (storedUser && token) {
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        } catch (error: any) {
          console.error('Auth init error:', error);
          // Only clear auth on 401/403 errors, not network errors
          if (error?.response?.status === 401 || error?.response?.status === 403) {
            authService.clearAuth();
            setUser(null);
          } else {
            // For network errors, use stored user as fallback
            setUser(storedUser);
          }
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const sendOtp = async (email: string): Promise<{ message: string; otp?: string }> => {
    return await authService.sendOTP(email);
  };

  const verifyOtp = async (email: string, otp: string) => {
    const response = await authService.verifyOTP(email, otp);
    console.log('OTP verify response:', response);

    if (response.accessToken && response.refreshToken) {
      authService.setTokens(response.accessToken, response.refreshToken);
    }

    if (response.admin) {
      authService.setUser(response.admin);
      setUser(response.admin);
    } else {
      console.error('No admin data in response:', response);
      throw new Error('Invalid response from server');
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      authService.clearAuth();
      setUser(null);
    }
  };

  const hasRole = (roles: AdminRole[]): boolean => {
    return user ? roles.includes(user.role) : false;
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        sendOtp,
        verifyOtp,
        logout,
        hasRole,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
}
