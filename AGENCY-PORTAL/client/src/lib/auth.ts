import apiClient from './api-client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  country?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  phone?: string;
  country?: string;
  createdAt: string;
  updatedAt: string;
}

// Token management
export const setTokens = (accessToken: string, refreshToken: string): void => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

export const getAccessToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refreshToken');
};

export const clearTokens = (): void => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};

// User management
export const setUser = (user: User): void => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// API calls
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/login', credentials);
  const { user, accessToken, refreshToken } = response;

  setTokens(accessToken, refreshToken);
  setUser(user);

  return response;
};

export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/register', data);
  const { user, accessToken, refreshToken } = response;

  setTokens(accessToken, refreshToken);
  setUser(user);

  return response;
};

export const logout = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout');
  } catch (error) {
    // Ignore errors on logout
    console.error('Logout error:', error);
  } finally {
    clearTokens();
  }
};

export const refreshToken = async (): Promise<AuthResponse> => {
  const refresh = getRefreshToken();
  if (!refresh) {
    throw new Error('No refresh token available');
  }

  const response = await apiClient.post('/auth/refresh-token', {
    refreshToken: refresh,
  });

  const { user, accessToken, refreshToken: newRefreshToken } = response;

  setTokens(accessToken, newRefreshToken);
  setUser(user);

  return response;
};

export const getMe = async (): Promise<User> => {
  const response = await apiClient.get('/auth/me');
  setUser(response);
  return response;
};

export const updateProfile = async (data: Partial<User>): Promise<User> => {
  const response = await apiClient.patch('/auth/profile', data);
  setUser(response);
  return response;
};

export const changePassword = async (data: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> => {
  await apiClient.post('/auth/change-password', data);
};

// OTP Login
export const sendOtp = async (email: string): Promise<{ message: string; otp?: string }> => {
  return apiClient.post('/auth/login/otp/send', { email });
};

export const verifyOtp = async (email: string, otp: string): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/login/otp/verify', { email, otp });
  const { user, accessToken, refreshToken } = response;

  setTokens(accessToken, refreshToken);
  setUser(user);

  return response;
};
