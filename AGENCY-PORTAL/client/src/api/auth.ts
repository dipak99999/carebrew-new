import apiClient from '@/lib/api-client';
import { User } from '@/lib/auth';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  agencyName: string;
  agencyEmail: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  inviteToken?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  return apiClient.post('/auth/login', credentials);
};

export const register = async (data: RegisterData): Promise<AuthResponse> => {
  return apiClient.post('/auth/register', data);
};

export const logout = async (): Promise<void> => {
  return apiClient.post('/auth/logout');
};

export const refreshToken = async (refreshToken: string): Promise<AuthResponse> => {
  return apiClient.post('/auth/refresh-token', { refreshToken });
};

export const getMe = async (): Promise<User> => {
  return apiClient.get('/auth/me');
};

export const updateProfile = async (data: Partial<User>): Promise<User> => {
  return apiClient.patch('/auth/profile', data);
};

export const changePassword = async (data: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> => {
  return apiClient.post('/auth/change-password', data);
};

export const forgotPassword = async (email: string): Promise<void> => {
  return apiClient.post('/auth/forgot-password', { email });
};

export const resetPassword = async (data: {
  token: string;
  password: string;
}): Promise<void> => {
  return apiClient.post('/auth/reset-password', data);
};

export const validateInviteToken = async (token: string): Promise<{
  valid: boolean;
  firstName: string;
  lastName: string;
  email: string;
  agencyName?: string;
  type: string;
}> => {
  return apiClient.get(`/auth/invite/validate/${token}`);
};

// OTP Login
export const sendOtp = async (email: string): Promise<{ message: string; otp?: string }> => {
  return apiClient.post('/auth/login/otp/send', { email });
};

export const verifyOtp = async (email: string, otp: string): Promise<AuthResponse> => {
  return apiClient.post('/auth/login/otp/verify', { email, otp });
};
