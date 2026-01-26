import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/lib/api';
import { connectAllSockets, disconnectAllSockets } from '@/lib/websocket';

interface Doctor {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  specialization: string;
  avatarUrl?: string;
  phone?: string;
  hospitalAffiliation?: string;
}

interface AuthContextType {
  doctor: Doctor | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithOtp: (email: string, otp: string) => Promise<void>;
  sendOtp: (email: string) => Promise<{ message: string; otp?: string }>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          // In a real app, you'd fetch the current doctor profile here
          // For now, we'll just mark as authenticated
          setIsLoading(false);

          // Connect WebSockets if authenticated
          connectAllSockets();
        } catch (error) {
          console.error('Auth check failed:', error);
          await authService.logout();
          setDoctor(null);
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Cleanup on unmount
    return () => {
      disconnectAllSockets();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      setDoctor(response.doctor as Doctor);

      // Connect WebSockets after successful login
      connectAllSockets();
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (email: string): Promise<{ message: string; otp?: string }> => {
    setIsLoading(true);
    try {
      const response = await authService.sendOtp(email);
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    setIsLoading(true);
    try {
      const response = await authService.verifyOtp(email, otp);
      setDoctor(response.doctor as Doctor);

      // Connect WebSockets after successful login
      connectAllSockets();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setDoctor(null);

      // Disconnect WebSockets on logout
      disconnectAllSockets();
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    // In a real app, fetch the latest profile
    // For now, this is a placeholder
  };

  const loginWithOtp = verifyOtp; // Alias for verifyOtp

  const value: AuthContextType = {
    doctor,
    isAuthenticated: authService.isAuthenticated(),
    isLoading,
    login,
    loginWithOtp,
    sendOtp,
    verifyOtp,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
