import apiClient from '@/lib/api-client';
import { AuthResponse, LoginRequest, AdminUser } from '@/types';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  async sendOTP(email: string): Promise<{ message: string; otp?: string }> {
    const response = await apiClient.post('/auth/otp/send', { email });
    return response.data;
  },

  async verifyOTP(email: string, otp: string): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/otp/verify', { email, otp });
    return response.data;
  },

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role?: string;
  }): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  async registerHospital(data: Record<string, any>): Promise<any> {
    const response = await apiClient.post('/auth/register/hospital', data);
    return response.data;
  },

  async registerDoctor(data: Record<string, any>): Promise<any> {
    const response = await apiClient.post('/auth/register/doctor', data);
    return response.data;
  },

  async inviteHospital(data: { firstName: string; lastName: string; email: string; hospitalName: string }): Promise<any> {
    const response = await apiClient.post('/auth/invite/hospital', data);
    return response.data;
  },

  async inviteDoctor(data: { firstName: string; lastName: string; email: string }): Promise<any> {
    const response = await apiClient.post('/auth/invite/doctor', data);
    return response.data;
  },

  async inviteAgency(data: { firstName: string; lastName: string; email: string; agencyName: string }): Promise<any> {
    const response = await apiClient.post('/auth/invite/agency', data);
    return response.data;
  },

  async inviteInsurance(data: { firstName: string; lastName: string; email: string }): Promise<any> {
    const response = await apiClient.post('/auth/invite/insurance', data);
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  async getCurrentUser(): Promise<AdminUser> {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  },

  setUser(user: AdminUser): void {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  },

  getStoredUser(): AdminUser | null {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr || userStr === 'undefined') {
        return null;
      }
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing stored user:', error);
      localStorage.removeItem('user');
      return null;
    }
  },

  clearAuth(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
};
