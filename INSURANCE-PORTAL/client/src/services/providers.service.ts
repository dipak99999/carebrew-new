import apiClient from '@/lib/api-client';
import { ApiResponse, PaginatedResponse, Provider, ProviderCredential, ProviderStatistics } from '@/types';

export interface ProviderFilters {
  providerType?: string;
  networkStatus?: string;
  isVerified?: boolean;
  city?: string;
  state?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const providersService = {
  // Get all providers with filters
  async getProviders(filters?: ProviderFilters): Promise<PaginatedResponse<Provider>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get(`/providers?${params.toString()}`);
  },

  // Get provider by ID
  async getProviderById(id: string): Promise<ApiResponse<Provider>> {
    return apiClient.get(`/providers/${id}`);
  },

  // Create provider
  async createProvider(data: Partial<Provider>): Promise<ApiResponse<Provider>> {
    return apiClient.post('/providers', data);
  },

  // Update provider
  async updateProvider(id: string, data: Partial<Provider>): Promise<ApiResponse<Provider>> {
    return apiClient.patch(`/providers/${id}`, data);
  },

  // Verify provider
  async verifyProvider(
    id: string,
    data: { verificationMethod: string; blockchainAddress?: string }
  ): Promise<ApiResponse<Provider>> {
    return apiClient.post(`/providers/${id}/verify`, data);
  },

  // Update network status
  async updateNetworkStatus(id: string, status: string, reason?: string): Promise<ApiResponse<Provider>> {
    return apiClient.patch(`/providers/${id}/network-status`, { status, reason });
  },

  // Add credential to provider
  async addCredential(providerId: string, data: Partial<ProviderCredential>): Promise<ApiResponse<ProviderCredential>> {
    return apiClient.post(`/providers/${providerId}/credentials`, data);
  },

  // Get provider credentials
  async getCredentials(providerId: string): Promise<ApiResponse<ProviderCredential[]>> {
    return apiClient.get(`/providers/${providerId}/credentials`);
  },

  // Get provider statistics
  async getStatistics(providerId: string): Promise<ApiResponse<ProviderStatistics>> {
    return apiClient.get(`/providers/${providerId}/statistics`);
  },

  // Delete provider
  async deleteProvider(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/providers/${id}`);
  },
};
