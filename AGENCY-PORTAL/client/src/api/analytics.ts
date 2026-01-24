import apiClient from '@/lib/api-client';
import {
  DashboardStats,
  PatientAnalytics,
  HospitalPerformance,
  RevenueAnalytics,
} from '@/types/api';

export const getDashboardStats = async (): Promise<DashboardStats> => {
  return apiClient.get('/analytics/dashboard');
};

export const getPatientAnalytics = async (params?: {
  startDate?: string;
  endDate?: string;
}): Promise<PatientAnalytics> => {
  return apiClient.get('/analytics/patients', { params });
};

export const getHospitalPerformance = async (params?: {
  startDate?: string;
  endDate?: string;
}): Promise<HospitalPerformance[]> => {
  return apiClient.get('/analytics/hospitals', { params });
};

export const getRevenueAnalytics = async (params?: {
  startDate?: string;
  endDate?: string;
}): Promise<RevenueAnalytics> => {
  return apiClient.get('/analytics/revenue', { params });
};

export const getTreatmentAnalytics = async (params?: {
  startDate?: string;
  endDate?: string;
}): Promise<any> => {
  return apiClient.get('/analytics/treatments', { params });
};

export const getCountryDistribution = async (): Promise<
  Array<{ country: string; count: number; percentage: number }>
> => {
  return apiClient.get('/analytics/countries');
};

export const getTreatmentTypeDistribution = async (): Promise<
  Array<{ type: string; count: number; percentage: number }>
> => {
  return apiClient.get('/analytics/treatment-types');
};
