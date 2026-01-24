import apiClient from '@/lib/api-client';
import {
  ApiResponse,
  PaginatedResponse,
  Claim,
  ClaimFilters,
  ClaimTimeline,
  ClaimDocument,
  CreateClaimData,
  UpdateClaimData,
  VerifyClaimData,
  ApproveClaimData,
  RejectClaimData,
} from '@/types';

export const claimsService = {
  // Get all claims with filters
  async getClaims(filters?: ClaimFilters): Promise<PaginatedResponse<Claim>> {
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

    return apiClient.get(`/claims?${params.toString()}`);
  },

  // Get claim by ID
  async getClaimById(id: string): Promise<ApiResponse<Claim>> {
    return apiClient.get(`/claims/${id}`);
  },

  // Create new claim
  async createClaim(data: CreateClaimData): Promise<ApiResponse<Claim>> {
    return apiClient.post('/claims', data);
  },

  // Update claim
  async updateClaim(id: string, data: UpdateClaimData): Promise<ApiResponse<Claim>> {
    return apiClient.patch(`/claims/${id}`, data);
  },

  // Submit claim for review
  async submitClaim(id: string): Promise<ApiResponse<Claim>> {
    return apiClient.post(`/claims/${id}/submit`);
  },

  // Verify claim
  async verifyClaim(id: string, data: VerifyClaimData): Promise<ApiResponse<Claim>> {
    return apiClient.post(`/claims/${id}/verify`, data);
  },

  // Approve claim
  async approveClaim(id: string, data: ApproveClaimData): Promise<ApiResponse<Claim>> {
    return apiClient.post(`/claims/${id}/approve`, data);
  },

  // Reject claim
  async rejectClaim(id: string, data: RejectClaimData): Promise<ApiResponse<Claim>> {
    return apiClient.post(`/claims/${id}/reject`, data);
  },

  // Assign claim to user
  async assignClaim(id: string, userId: string): Promise<ApiResponse<Claim>> {
    return apiClient.post(`/claims/${id}/assign`, { userId });
  },

  // Get claim timeline
  async getTimeline(id: string): Promise<ApiResponse<ClaimTimeline[]>> {
    return apiClient.get(`/claims/${id}/timeline`);
  },

  // Upload document to claim
  async uploadDocument(
    claimId: string,
    file: File,
    documentType: ClaimDocument['documentType']
  ): Promise<ApiResponse<ClaimDocument>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);

    return apiClient.post(`/claims/${claimId}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Get claim documents
  async getDocuments(claimId: string): Promise<ApiResponse<ClaimDocument[]>> {
    return apiClient.get(`/claims/${claimId}/documents`);
  },

  // Delete claim document
  async deleteDocument(claimId: string, documentId: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/claims/${claimId}/documents/${documentId}`);
  },

  // Get claims statistics
  async getStatistics(filters?: ClaimFilters): Promise<
    ApiResponse<{
      total: number;
      byStatus: Array<{ status: string; count: number }>;
      totalAmount: number;
      averageAmount: number;
    }>
  > {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get(`/claims/statistics?${params.toString()}`);
  },
};
