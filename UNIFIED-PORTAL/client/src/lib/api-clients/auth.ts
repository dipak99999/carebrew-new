import axios from 'axios';

const AUTH_API = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:3003/api/v1';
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

export const authApi = {
  unifiedLogin: async (email: string, password: string): Promise<LoginResponse> =>
    (await authClient.post('/auth/unified-login', { email, password })).data,

  sendOtp: async (email: string) =>
    (await authClient.post('/auth/send-otp', { email })).data,

  verifyOtp: async (email: string, otp: string): Promise<LoginResponse> =>
    (await authClient.post('/auth/verify-otp', { email, otp })).data,

  refresh: async (refreshToken: string) =>
    (await authClient.post('/auth/refresh', { refreshToken })).data,

  logout: async (token: string) =>
    authClient.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } }),
};
