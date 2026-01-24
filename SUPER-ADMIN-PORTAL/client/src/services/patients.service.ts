import apiClient from '@/lib/api-client';
import { Patient, PaginatedResponse } from '@/types';

interface PatientQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  country?: string;
  startDate?: string;
  endDate?: string;
}

export const patientsService = {
  async getAll(params: PatientQueryParams = {}): Promise<PaginatedResponse<Patient>> {
    const response = await apiClient.get('/patients', { params });
    return response.data;
  },

  async getOne(id: string): Promise<Patient> {
    const response = await apiClient.get(`/patients/${id}`);
    return response.data;
  },

  async updateStatus(id: string, status: string, reason?: string): Promise<Patient> {
    const response = await apiClient.patch(`/patients/${id}/status`, { status, reason });
    return response.data;
  },

  async resetPassword(id: string): Promise<{ message: string; newPassword: string }> {
    const response = await apiClient.post(`/patients/${id}/reset-password`);
    return response.data;
  },

  async getStatistics(): Promise<any> {
    const response = await apiClient.get('/patients/statistics');
    return response.data;
  },

  async export(params: PatientQueryParams = {}): Promise<any> {
    const response = await apiClient.post('/patients/export', params);
    return response.data;
  },
};
