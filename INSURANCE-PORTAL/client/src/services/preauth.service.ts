import apiClient from '@/lib/api-client';
import { ApiResponse, PaginatedResponse, PreAuthorization } from '@/types';

export interface PreAuthFilters {
  status?: string;
  patientId?: string;
  providerId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const preauthService = {
  // Get all pre-authorizations with filters
  async getPreAuths(filters?: PreAuthFilters): Promise<PaginatedResponse<PreAuthorization>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get(`/pre-auth?${params.toString()}`);
  },

  // Get pre-authorization by ID
  async getPreAuthById(id: string): Promise<ApiResponse<PreAuthorization>> {
    return apiClient.get(`/pre-auth/${id}`);
  },

  // Create pre-authorization
  async createPreAuth(data: Partial<PreAuthorization>): Promise<ApiResponse<PreAuthorization>> {
    return apiClient.post('/pre-auth', data);
  },

  // Approve pre-authorization
  async approvePreAuth(
    id: string,
    data: { approvedAmount: number; validUntil: string; notes?: string }
  ): Promise<ApiResponse<PreAuthorization>> {
    return apiClient.post(`/pre-auth/${id}/approve`, data);
  },

  // Deny pre-authorization
  async denyPreAuth(id: string, reason: string): Promise<ApiResponse<PreAuthorization>> {
    return apiClient.post(`/pre-auth/${id}/deny`, { reason });
  },

  // Analyze coverage
  async analyzeCoverage(id: string): Promise<ApiResponse<PreAuthorization>> {
    return apiClient.post(`/pre-auth/${id}/analyze-coverage`);
  },

  // Check medical necessity
  async checkMedicalNecessity(id: string): Promise<ApiResponse<{ score: number; factors: any[] }>> {
    return apiClient.post(`/pre-auth/${id}/medical-necessity`);
  },
};
