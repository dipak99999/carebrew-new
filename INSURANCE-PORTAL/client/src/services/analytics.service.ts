import apiClient from '@/lib/api-client';
import { ApiResponse, DashboardStats, ClaimTrend, ProcessingTimeMetrics, FinancialSummary } from '@/types';

export interface DateRangeFilter {
  startDate?: string;
  endDate?: string;
}

export const analyticsService = {
  // Get dashboard statistics
  async getDashboard(): Promise<ApiResponse<DashboardStats>> {
    return apiClient.get('/analytics/dashboard');
  },

  // Get claims by type
  async getClaimsByType(
    dateRange?: DateRangeFilter
  ): Promise<ApiResponse<Array<{ type: string; count: number; amount: number }>>> {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/claims-by-type?${params.toString()}`);
  },

  // Get claims by provider
  async getClaimsByProvider(
    dateRange?: DateRangeFilter
  ): Promise<ApiResponse<Array<{ providerId: string; providerName: string; count: number; amount: number }>>> {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/claims-by-provider?${params.toString()}`);
  },

  // Get processing times
  async getProcessingTimes(dateRange?: DateRangeFilter): Promise<ApiResponse<ProcessingTimeMetrics>> {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/processing-times?${params.toString()}`);
  },

  // Get fraud rates
  async getFraudRates(
    dateRange?: DateRangeFilter
  ): Promise<
    ApiResponse<{
      totalClaims: number;
      fraudulentClaims: number;
      fraudRate: number;
      amountSaved: number;
    }>
  > {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/fraud-rates?${params.toString()}`);
  },

  // Get approval rates
  async getApprovalRates(
    dateRange?: DateRangeFilter
  ): Promise<
    ApiResponse<{
      totalClaims: number;
      approvedClaims: number;
      rejectedClaims: number;
      approvalRate: number;
    }>
  > {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/approval-rates?${params.toString()}`);
  },

  // Get financial summary
  async getFinancialSummary(dateRange?: DateRangeFilter): Promise<ApiResponse<FinancialSummary>> {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/financial-summary?${params.toString()}`);
  },

  // Get trends
  async getTrends(dateRange?: DateRangeFilter): Promise<ApiResponse<ClaimTrend[]>> {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);

    return apiClient.get(`/analytics/trends?${params.toString()}`);
  },
};
