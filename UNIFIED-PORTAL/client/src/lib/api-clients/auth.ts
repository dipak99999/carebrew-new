import axios from 'axios';

const AUTH_API = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:3010/api/v1';
const authClient = axios.create({ baseURL: AUTH_API, timeout: 30000, headers: { 'Content-Type': 'application/json' } });

export interface UnifiedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  types: string[];
  status: string;
  hasDoctorAccess: boolean;
  hasHospitalAccess: boolean;
  hasPatientAccess: boolean;
  availablePortals: string[];
  hospitalName?: string;
  hospitalEmail?: string;
  hospitalId?: string;
  isHospitalAdmin?: boolean;
  specialization?: string;
  licenseNumber?: string;
  doctorId?: string;
  roleId: string;
  roleName: string;
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  user: UnifiedUser;
}

// Server wraps responses in { success, data, timestamp } — unwrap with .data.data
const unwrap = (res: any) => res.data?.data || res.data;

export const authApi = {
  unifiedLogin: async (email: string, password: string): Promise<LoginResponse> =>
    unwrap(await authClient.post('/auth/unified-login', { email, password })),

  sendOtp: async (email: string) =>
    unwrap(await authClient.post('/auth/send-otp', { email })),

  verifyOtp: async (email: string, otp: string): Promise<LoginResponse> =>
    unwrap(await authClient.post('/auth/verify-otp', { email, otp })),

  refresh: async (refreshToken: string) =>
    unwrap(await authClient.post('/auth/refresh', { refreshToken })),

  logout: async (token: string) =>
    authClient.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } }),
};
