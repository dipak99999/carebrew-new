import { apiClient } from '@/lib/api-client';

export interface RegisterDto {
  // Required fields
  email: string;
  password: string;
  firstName: string;
  lastName: string;

  // Optional personal info
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  passportNumber?: string;

  // Emergency contact
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;

  // Medical profile
  bloodType?: string;
  allergies?: string[];
  chronicConditions?: string[];
  currentMedications?: string[];
  pastSurgeries?: string[];
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface SendOtpResponse {
  message: string;
  otp?: string; // Only in development mode
}

export interface VerifyOtpDto {
  email: string;
  otp: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  message?: string;
  userId?: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  profilePicture?: string; // Alias for avatar
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  passportNumber?: string;
  bloodType?: string;
  allergies?: string[];
  chronicConditions?: string[];
  currentMedications?: string[];
  pastSurgeries?: string[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  status?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  twoFactorEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

class AuthService {
  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);

    // Auto-login after registration if tokens are returned
    if (response.accessToken && response.refreshToken) {
      apiClient.setAuthTokens(response.accessToken, response.refreshToken);
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
    }

    return response;
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);

    // Store tokens
    if (response.accessToken && response.refreshToken) {
      apiClient.setAuthTokens(response.accessToken, response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    return response;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Ignore errors during logout - we'll clear tokens anyway
      console.error('Logout API error:', error);
    } finally {
      apiClient.logout();
      localStorage.removeItem('user');
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>('/auth/me');
    localStorage.setItem('user', JSON.stringify(response));
    return response;
  }

  async enable2FA(): Promise<{ secret: string; qrCode: string }> {
    return apiClient.post('/auth/2fa/enable');
  }

  async verify2FA(token: string): Promise<void> {
    return apiClient.post('/auth/2fa/verify', { token });
  }

  async sendOtp(email: string): Promise<SendOtpResponse> {
    return apiClient.post<SendOtpResponse>('/auth/otp/send', { email });
  }

  async verifyOtp(data: VerifyOtpDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/otp/verify', data);

    // Store tokens
    if (response.accessToken && response.refreshToken) {
      apiClient.setAuthTokens(response.accessToken, response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    return response;
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/refresh', { refreshToken });
  }

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return apiClient.isAuthenticated();
  }
}

export const authService = new AuthService();
