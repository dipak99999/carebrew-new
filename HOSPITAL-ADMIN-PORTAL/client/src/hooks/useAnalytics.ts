import { useQuery } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';

export interface DashboardStats {
  totalPatients: number;
  activeAdmissions?: number;
  activePatients?: number;
  pendingProposals?: number;
  newPatientsThisMonth?: number;
  newPatientsLastMonth?: number;
  patientGrowth?: number;
  monthlyRevenue?: number;
  lastMonthRevenue?: number;
  revenueGrowth?: number;
  revenue?: {
    total: number;
    pending: number;
    collected: number;
  };
  recentActivities?: any[];
}

export interface PatientAnalytics {
  demographics: {
    byGender: Array<{ gender: string; count: number; percentage: number }>;
    byAge: Array<{ ageGroup: string; count: number; percentage: number }>;
    byBloodGroup: Array<{ bloodGroup: string; count: number; percentage: number }>;
  };
  bySource: Array<{ source: string; count: number; percentage: number }>;
  byStage: Array<{ stage: string; count: number; percentage: number }>;
  byPriority: Array<{ priority: string; count: number; percentage: number }>;
  totalPatients: number;
}

export interface ConversionFunnel {
  stages: Array<{
    stage: string;
    count: number;
    percentage: string;
    dropoffRate?: string;
  }>;
  overallConversionRate: string;
}

export interface RevenueAnalytics {
  totalRevenue: number;
  paidRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    invoices: number;
  }>;
  revenueByTreatment: Array<{
    treatmentName: string;
    revenue: number;
    count: number;
  }>;
  paymentMethodBreakdown: Array<{
    method: string;
    amount: number;
    percentage: number;
  }>;
}

// Get dashboard statistics
export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<DashboardStats>>('/analytics/dashboard');
      return response.data.data;
    },
  });
};

// Get patient analytics
export const usePatientAnalytics = (filters?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['patient-analytics', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get<ApiResponse<PatientAnalytics>>(`/analytics/patients?${params.toString()}`);
      return response.data.data;
    },
  });
};

// Get conversion funnel
export const useConversionFunnel = (filters?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['conversion-funnel', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get<ApiResponse<ConversionFunnel>>(`/analytics/funnel?${params.toString()}`);
      return response.data.data;
    },
  });
};

// Get revenue analytics
export const useRevenueAnalytics = (filters?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['revenue-analytics', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get<ApiResponse<RevenueAnalytics>>(`/analytics/revenue?${params.toString()}`);
      return response.data.data;
    },
  });
};

// Get treatment statistics
export const useTreatmentStats = (filters?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['treatment-stats', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get<ApiResponse<any>>(`/analytics/treatments?${params.toString()}`);
      return response.data.data;
    },
  });
};

// Get doctor performance
export const useDoctorPerformance = (filters?: { startDate?: string; endDate?: string; doctorId?: string }) => {
  return useQuery({
    queryKey: ['doctor-performance', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.doctorId) params.append('doctorId', filters.doctorId);

      const response = await apiClient.get<ApiResponse<any>>(`/analytics/doctors?${params.toString()}`);
      return response.data.data;
    },
  });
};
