import { useQuery } from '@tanstack/react-query';
import * as analyticsApi from '@/api/analytics';

// Query keys
export const analyticsKeys = {
  all: ['analytics'] as const,
  dashboard: () => [...analyticsKeys.all, 'dashboard'] as const,
  patients: (params?: { startDate?: string; endDate?: string }) =>
    [...analyticsKeys.all, 'patients', params] as const,
  hospitals: (params?: { startDate?: string; endDate?: string }) =>
    [...analyticsKeys.all, 'hospitals', params] as const,
  revenue: (params?: { startDate?: string; endDate?: string }) =>
    [...analyticsKeys.all, 'revenue', params] as const,
  treatments: (params?: { startDate?: string; endDate?: string }) =>
    [...analyticsKeys.all, 'treatments', params] as const,
  countries: () => [...analyticsKeys.all, 'countries'] as const,
  treatmentTypes: () => [...analyticsKeys.all, 'treatment-types'] as const,
};

// Queries
export function useDashboardStats() {
  return useQuery({
    queryKey: analyticsKeys.dashboard(),
    queryFn: () => analyticsApi.getDashboardStats(),
    staleTime: 60000, // 1 minute
  });
}

export function usePatientAnalytics(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: analyticsKeys.patients(params),
    queryFn: () => analyticsApi.getPatientAnalytics(params),
    staleTime: 60000,
  });
}

export function useHospitalPerformance(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: analyticsKeys.hospitals(params),
    queryFn: () => analyticsApi.getHospitalPerformance(params),
    staleTime: 60000,
  });
}

export function useRevenueAnalytics(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: analyticsKeys.revenue(params),
    queryFn: () => analyticsApi.getRevenueAnalytics(params),
    staleTime: 60000,
  });
}

export function useTreatmentAnalytics(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: analyticsKeys.treatments(params),
    queryFn: () => analyticsApi.getTreatmentAnalytics(params),
    staleTime: 60000,
  });
}

export function useCountryDistribution() {
  return useQuery({
    queryKey: analyticsKeys.countries(),
    queryFn: () => analyticsApi.getCountryDistribution(),
    staleTime: 300000, // 5 minutes
  });
}

export function useTreatmentTypeDistribution() {
  return useQuery({
    queryKey: analyticsKeys.treatmentTypes(),
    queryFn: () => analyticsApi.getTreatmentTypeDistribution(),
    staleTime: 300000,
  });
}
