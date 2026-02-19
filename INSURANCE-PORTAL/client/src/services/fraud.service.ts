import apiClient from '@/lib/api-client';
import { ApiResponse, PaginatedResponse, FraudAlert, FraudAlertStatus, FraudPattern } from '@/types';

export interface FraudAlertFilters {
  status?: FraudAlertStatus | FraudAlertStatus[];
  severity?: string;
  claimId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export const fraudService = {
  // Get all fraud alerts with filters
  async getAlerts(filters?: FraudAlertFilters): Promise<PaginatedResponse<FraudAlert>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v) => params.append(key, v.toString()));
          } else {
            params.append(key, value.toString());
          }
        }
      });
    }

    return apiClient.get(`/fraud-detection/alerts?${params.toString()}`);
  },

  // Get fraud alert by ID
  async getAlertById(id: string): Promise<ApiResponse<FraudAlert>> {
    return apiClient.get(`/fraud-detection/alerts/${id}`);
  },

  // Get risk score for a claim
  async getRiskScore(claimId: string): Promise<ApiResponse<{ claimId: string; riskScore: number; factors: any[] }>> {
    return apiClient.get(`/fraud-detection/risk-score/${claimId}`);
  },

  // Scan claim for fraud
  async scanClaim(claimId: string): Promise<ApiResponse<{ alerts: FraudAlert[]; riskScore: number }>> {
    return apiClient.post(`/fraud-detection/scan/${claimId}`);
  },

  // Investigate alert
  async investigateAlert(id: string, notes: string): Promise<ApiResponse<FraudAlert>> {
    return apiClient.post(`/fraud/alerts/${id}/investigate`, { notes });
  },

  // Resolve alert
  async resolveAlert(
    id: string,
    resolution: string,
    isFraudulent: boolean
  ): Promise<ApiResponse<FraudAlert>> {
    return apiClient.post(`/fraud/alerts/${id}/resolve`, { resolution, isFraudulent });
  },

  // Get fraud patterns
  async getPatterns(): Promise<ApiResponse<FraudPattern[]>> {
    return apiClient.get('/fraud-detection/patterns');
  },

  // Get fraud statistics
  async getStatistics(startDate?: string, endDate?: string): Promise<
    ApiResponse<{
      totalAlerts: number;
      byStatus: Array<{ status: string; count: number }>;
      bySeverity: Array<{ severity: string; count: number }>;
      fraudulentClaims: number;
      amountSaved: number;
    }>
  > {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    return apiClient.get(`/fraud-detection/statistics?${params.toString()}`);
  },
};
