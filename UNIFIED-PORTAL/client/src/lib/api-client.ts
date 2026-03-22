import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

// API Configuration — Unified Portal backend
const API_BASE_URL = import.meta.env.VITE_HOSPITAL_ADMIN_API_URL || 'http://localhost:3010/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Token management — uses unified token keys
const TOKEN_KEY = 'unified_access_token';
const REFRESH_TOKEN_KEY = 'unified_refresh_token';

export const tokenManager = {
  getAccessToken: () => sessionStorage.getItem(TOKEN_KEY),
  setAccessToken: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  getRefreshToken: () => sessionStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => sessionStorage.setItem(REFRESH_TOKEN_KEY, token),
  clearTokens: () => { sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(REFRESH_TOKEN_KEY); },
  setTokens: (accessToken: string, refreshToken: string) => { sessionStorage.setItem(TOKEN_KEY, accessToken); sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken); },
};

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenManager.getAccessToken();
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// Response interceptor — unwrap { success, data } wrapper
apiClient.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && 'success' in response.data && 'data' in response.data) {
      response.data = response.data.data;
    }
    return response;
  },
);

// Response interceptor — token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v?: unknown) => void; reject: (r?: unknown) => void }> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(p => error ? p.reject(error) : p.resolve(token));
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => { failedQueue.push({ resolve, reject }); })
          .then(token => { if (originalRequest.headers) originalRequest.headers.Authorization = `Bearer ${token}`; return apiClient(originalRequest); })
          .catch(err => Promise.reject(err));
      }
      originalRequest._retry = true;
      isRefreshing = true;
      const refreshToken = tokenManager.getRefreshToken();
      if (!refreshToken) { tokenManager.clearTokens(); window.location.href = '/login'; return Promise.reject(error); }
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = response.data;
        tokenManager.setTokens(accessToken, newRefresh);
        if (originalRequest.headers) originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        tokenManager.clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally { isRefreshing = false; }
    }
    return Promise.reject(error);
  },
);

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number };
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
  details?: any;
}

export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    return apiError?.message || error.message || 'An unexpected error occurred';
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred';
};

export default apiClient;
