import apiClient, { tokenStorage } from './client';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  specialization?: string;
  licenseNumber?: string;
}

export interface LoginOtpDto {
  email: string;
  otp: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  doctor: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface Setup2FAResponse {
  secret: string;
  qrCode: string;
}

class AuthService {
  /**
   * Register a new doctor
   */
  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    this.saveTokens(response.data);
    return response.data;
  }

  /**
   * Login with email and password
   */
  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    this.saveTokens(response.data);
    return response.data;
  }

  /**
   * Request OTP for login
   */
  async requestOtp(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/otp/request', { email });
    return response.data;
  }

  /**
   * Send OTP (alias for requestOtp with enhanced response)
   */
  async sendOtp(email: string): Promise<{ message: string; otp?: string }> {
    const response = await apiClient.post<{ message: string; otp?: string }>('/auth/send-otp', { email });
    return response.data;
  }

  /**
   * Login with OTP
   */
  async loginWithOtp(data: LoginOtpDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login/otp', data);
    this.saveTokens(response.data);
    return response.data;
  }

  /**
   * Verify OTP and login
   */
  async verifyOtp(email: string, otp: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/verify-otp', { email, otp });
    this.saveTokens(response.data);
    return response.data;
  }

  /**
   * Setup 2FA
   */
  async setup2FA(): Promise<Setup2FAResponse> {
    const response = await apiClient.post<Setup2FAResponse>('/auth/2fa/setup');
    return response.data;
  }

  /**
   * Verify 2FA token
   */
  async verify2FA(token: string): Promise<{ verified: boolean }> {
    const response = await apiClient.post('/auth/2fa/verify', { token });
    return response.data;
  }

  /**
   * Refresh access token
   */
  async refresh(): Promise<AuthResponse> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<AuthResponse>('/auth/refresh', {
      refreshToken,
    });
    this.saveTokens(response.data);
    return response.data;
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      this.clearTokens();
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/password/reset', { email });
    return response.data;
  }

  /**
   * Save authentication tokens
   */
  private saveTokens(authData: AuthResponse): void {
    tokenStorage.setToken(authData.accessToken);
    tokenStorage.setRefreshToken(authData.refreshToken);
  }

  /**
   * Clear authentication tokens
   */
  private clearTokens(): void {
    tokenStorage.clearTokens();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!tokenStorage.getToken();
  }
}

export const authService = new AuthService();
