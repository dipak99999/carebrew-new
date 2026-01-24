import apiClient, { tokenStorage } from './client';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  hospitalName: string;
  hospitalType: string;
  hospitalSize: string;
  adminFirstName: string;
  adminLastName: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface LoginOtpDto {
  email: string;
  otp: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    hospitalName?: string;
  };
}

class AuthService {
  /**
   * Register a new hospital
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
   * Send OTP to email
   */
  async sendOtp(email: string): Promise<{ message: string; otp?: string }> {
    const response = await apiClient.post<{ message: string; otp?: string }>('/auth/send-otp', { email });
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
