export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SUPPORT = 'support',
  VIEWER = 'viewer',
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AdminRole;
  status: string;
  twoFactorEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  admin: AdminUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  status: string;
  createdAt: string;
}

export interface Provider {
  id: string;
  name: string;
  type: string;
  email: string;
  phone: string;
  country: string;
  status: string;
  verified: boolean;
  rating: number;
  createdAt: string;
}

export interface Treatment {
  id: string;
  treatmentName: string;
  specialty: string;
  country: string;
  status: string;
  estimatedCost: number;
  currency: string;
  createdAt: string;
  patientFirstName: string;
  patientLastName: string;
  providerName: string;
}

export interface DashboardStats {
  patients: {
    total: number;
    active: number;
    newThisMonth: number;
  };
  providers: {
    total: number;
    active: number;
    pending: number;
    verified: number;
  };
  treatments: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  };
  revenue: {
    total: number;
    average: number;
    thisMonth: number;
  };
  recentActivity: any[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
