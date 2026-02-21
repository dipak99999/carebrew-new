import apiClient from '@/lib/api-client';
import { ApiResponse, User, AuthTokens, RegisterData, LoginData } from '@/types';

export const authService = {
  // Register new user
  async register(data: RegisterData): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    return apiClient.post('/auth/register', data);
  },

  // Login with email and password
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    return apiClient.post('/auth/login', { email, password });
  },

  // Logout
  async logout(): Promise<ApiResponse<void>> {
    const refreshToken = localStorage.getItem('refreshToken');
    return apiClient.post('/auth/logout', { refreshToken });
  },

  // Send OTP to email
  async sendOTP(email: string): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/auth/otp/send', { email });
  },

  // Verify OTP
  async verifyOTP(email: string, otp: string): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    return apiClient.post('/auth/otp/verify', { email, otp });
  },

  // Refresh access token
  async refreshToken(refreshToken: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    return apiClient.post('/auth/refresh', { refreshToken });
  },

  // Get current user profile
  async getMe(): Promise<ApiResponse<User>> {
    return apiClient.get('/auth/me');
  },

  // Update profile
  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    return apiClient.patch('/auth/profile', data);
  },

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },

  // Request password reset
  async forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/auth/forgot-password', { email });
  },

  // Reset password with token
  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/auth/reset-password', { token, newPassword });
  },

  // Validate invitation token
  async validateInviteToken(token: string): Promise<ApiResponse<{
    valid: boolean;
    firstName: string;
    lastName: string;
    email: string;
    type: string;
  }>> {
    return apiClient.get(`/auth/invite/validate/${token}`);
  },
};
