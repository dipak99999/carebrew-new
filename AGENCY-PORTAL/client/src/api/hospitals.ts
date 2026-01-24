import apiClient from '@/lib/api-client';
import {
  Hospital,
  HospitalFilters,
  CreateHospitalDto,
  UpdateHospitalDto,
  PaginatedResponse,
} from '@/types/api';

export const getHospitals = async (
  params?: HospitalFilters
): Promise<PaginatedResponse<Hospital>> => {
  return apiClient.get('/hospitals', { params });
};

export const getHospital = async (id: string): Promise<Hospital> => {
  return apiClient.get(`/hospitals/${id}`);
};

export const createHospital = async (data: CreateHospitalDto): Promise<Hospital> => {
  return apiClient.post('/hospitals', data);
};

export const updateHospital = async ({
  id,
  data,
}: {
  id: string;
  data: UpdateHospitalDto;
}): Promise<Hospital> => {
  return apiClient.patch(`/hospitals/${id}`, data);
};

export const deleteHospital = async (id: string): Promise<void> => {
  return apiClient.delete(`/hospitals/${id}`);
};

export const sendHospitalInquiry = async ({
  hospitalId,
  patientId,
  message,
}: {
  hospitalId: string;
  patientId: string;
  message: string;
}): Promise<any> => {
  return apiClient.post(`/hospitals/${hospitalId}/inquiries`, {
    patientId,
    message,
  });
};

export const getHospitalPerformance = async (hospitalId: string): Promise<any> => {
  return apiClient.get(`/hospitals/${hospitalId}/performance`);
};
