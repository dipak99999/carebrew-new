import apiClient from '@/lib/api-client';
import { Provider, PaginatedResponse } from '@/types';

interface ProviderQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  country?: string;
  specialty?: string;
  verified?: boolean;
}

export const providersService = {
  async getAll(params: ProviderQueryParams = {}): Promise<PaginatedResponse<Provider>> {
    const response = await apiClient.get('/providers', { params });
    return response.data;
  },

  async getPending(): Promise<any[]> {
    const response = await apiClient.get('/providers/pending');
    return response.data;
  },

  async getOne(id: string): Promise<Provider> {
    const response = await apiClient.get(`/providers/${id}`);
    return response.data;
  },

  async approve(id: string, notes?: string): Promise<Provider> {
    const response = await apiClient.post(`/providers/${id}/approve`, { notes });
    return response.data;
  },

  async reject(id: string, reason: string, notes?: string): Promise<Provider> {
    const response = await apiClient.post(`/providers/${id}/reject`, { reason, notes });
    return response.data;
  },

  async verify(id: string, verified: boolean, accreditations?: string[], notes?: string): Promise<Provider> {
    const response = await apiClient.patch(`/providers/${id}/verify`, {
      verified,
      accreditations,
      notes,
    });
    return response.data;
  },

  async updateStatus(id: string, status: string, reason?: string): Promise<Provider> {
    const response = await apiClient.patch(`/providers/${id}/status`, { status, reason });
    return response.data;
  },

  async getPerformance(id: string): Promise<any> {
    const response = await apiClient.get(`/providers/${id}/performance`);
    return response.data;
  },

  async getStatistics(): Promise<any> {
    const response = await apiClient.get('/providers/statistics');
    return response.data;
  },

  async getInvitations(type?: string): Promise<any[]> {
    const params = type ? { type } : {};
    const response = await apiClient.get('/auth/invitations', { params });
    return response.data;
  },
};
