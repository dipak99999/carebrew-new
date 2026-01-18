import { apiClient } from '@/lib/api-client';

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface LoginDto {
  email: string;
  password: string;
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
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  bloodType?: string;
  allergies?: string[];
  chronicConditions?: string[];
  status: string;
}

class AuthService {
  async register(data: RegisterDto): Promise<any> {
    const response = await apiClient.post('/auth/register', data);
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

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return apiClient.isAuthenticated();
  }
}

export const authService = new AuthService();
