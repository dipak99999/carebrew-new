import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/lib/api';
import { connectAllSockets, disconnectAllSockets } from '@/lib/websocket';

interface Doctor {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  type?: string;
  status?: string;
  // Personal details
  dateOfBirth?: string;
  gender?: string;
  // Credentials
  primarySpecialization?: string;
  subSpecialization?: string;
  medicalLicenseNumber?: string;
  licenseExpiryDate?: string;
  medicalCouncilRegistration?: string;
  npiNumber?: string;
  deaNumber?: string;
  yearsOfExperience?: number;
  // Education
  highestDegree?: string;
  university?: string;
  graduationYear?: string;
  additionalCertifications?: string;
  // Practice
  currentHospital?: string;
  consultationFee?: string;
  consultationHours?: string;
  languagesSpoken?: string;
  availableForTeleconsultation?: boolean;
  professionalBio?: string;
  // Address
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  // Account
  emailVerified?: boolean;
  phoneVerified?: boolean;
  twoFactorEnabled?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
  doctorId?: string;
  roleId?: string;
  roleName?: string;
  permissions?: string[];
  isDoctor?: boolean;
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

  // Log when doctor state changes
  useEffect(() => {
    console.log('=== DOCTOR STATE CHANGED ===');
    console.log('Doctor:', doctor);
    console.log('Has token:', authService.isAuthenticated());
    console.log('Computed isAuthenticated:', !!doctor && authService.isAuthenticated());
  }, [doctor]);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          // Fetch current user profile
          const profile = await authService.getProfile();
          setDoctor(profile as Doctor);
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
    console.log('=== AuthContext.login() called ===');
    console.log('Email:', email);
    setIsLoading(true);
    try {
      console.log('Calling authService.login()...');
      const response = await authService.login({ email, password });
      console.log('=== Login Response ===', response);
      console.log('Response keys:', Object.keys(response));

      // Check if tokens were saved
      const savedToken = localStorage.getItem('doctor_access_token');
      console.log('Token saved to localStorage:', savedToken ? 'YES (length: ' + savedToken.length + ')' : 'NO');
      console.log('isAuthenticated after login:', authService.isAuthenticated());

      // The response now has 'user' instead of 'doctor'
      const userData = (response as any).user || response.doctor;
      console.log('User data extracted:', userData);

      if (!userData) {
        console.error('No user data found in response!');
        throw new Error('No user data in response');
      }

      console.log('Setting doctor state with:', userData);
      setDoctor(userData as Doctor);
      setIsLoading(false);

      // Connect WebSockets after successful login
      connectAllSockets();
      console.log('=== Login process completed successfully ===');
    } catch (error) {
      console.error('=== Login failed ===', error);
      setIsLoading(false);
      throw error; // Re-throw to let the calling component handle it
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
      console.log('OTP Login response:', response);
      // The response now has 'user' instead of 'doctor'
      const userData = (response as any).user || response.doctor;
      if (!userData) {
        throw new Error('No user data in response');
      }
      setDoctor(userData as Doctor);
      setIsLoading(false);

      // Connect WebSockets after successful login
      connectAllSockets();
    } catch (error) {
      console.error('OTP Login failed:', error);
      setIsLoading(false);
      throw error; // Re-throw to let the calling component handle it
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
    try {
      const profile = await authService.getProfile();
      setDoctor(profile as Doctor);
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  const loginWithOtp = verifyOtp; // Alias for verifyOtp

  // Compute isAuthenticated based on doctor state AND token presence
  const isAuthenticated = !!doctor && authService.isAuthenticated();

  const value: AuthContextType = {
    doctor,
    isAuthenticated,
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
