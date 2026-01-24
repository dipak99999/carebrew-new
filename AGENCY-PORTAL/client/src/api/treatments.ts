import apiClient from '@/lib/api-client';
import {
  Treatment,
  TreatmentFilters,
  CreateTreatmentDto,
  UpdateTreatmentDto,
  PaginatedResponse,
} from '@/types/api';

export const getTreatments = async (
  params?: TreatmentFilters
): Promise<PaginatedResponse<Treatment>> => {
  return apiClient.get('/treatments', { params });
};

export const getTreatment = async (id: string): Promise<Treatment> => {
  return apiClient.get(`/treatments/${id}`);
};

export const createTreatment = async (data: CreateTreatmentDto): Promise<Treatment> => {
  return apiClient.post('/treatments', data);
};

export const updateTreatment = async ({
  id,
  data,
}: {
  id: string;
  data: UpdateTreatmentDto;
}): Promise<Treatment> => {
  return apiClient.patch(`/treatments/${id}`, data);
};

export const deleteTreatment = async (id: string): Promise<void> => {
  return apiClient.delete(`/treatments/${id}`);
};

export const sendProposal = async ({
  treatmentId,
  proposal,
}: {
  treatmentId: string;
  proposal: {
    description: string;
    cost: number;
    duration: number;
  };
}): Promise<Treatment> => {
  return apiClient.post(`/treatments/${treatmentId}/proposal`, proposal);
};

export const approveProposal = async (treatmentId: string): Promise<Treatment> => {
  return apiClient.post(`/treatments/${treatmentId}/approve`);
};

export const cancelTreatment = async ({
  treatmentId,
  reason,
}: {
  treatmentId: string;
  reason?: string;
}): Promise<Treatment> => {
  return apiClient.post(`/treatments/${treatmentId}/cancel`, { reason });
};
