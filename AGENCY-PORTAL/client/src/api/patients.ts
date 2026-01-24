import apiClient from '@/lib/api-client';
import {
  Patient,
  PatientFilters,
  CreatePatientDto,
  UpdatePatientDto,
  PaginatedResponse,
} from '@/types/api';

export const getPatients = async (
  params?: PatientFilters
): Promise<PaginatedResponse<Patient>> => {
  return apiClient.get('/patients', { params });
};

export const getPatient = async (id: string): Promise<Patient> => {
  return apiClient.get(`/patients/${id}`);
};

export const createPatient = async (data: CreatePatientDto): Promise<Patient> => {
  return apiClient.post('/patients', data);
};

export const updatePatient = async ({
  id,
  data,
}: {
  id: string;
  data: UpdatePatientDto;
}): Promise<Patient> => {
  return apiClient.patch(`/patients/${id}`, data);
};

export const deletePatient = async (id: string): Promise<void> => {
  return apiClient.delete(`/patients/${id}`);
};

export const assignCoordinator = async ({
  patientId,
  coordinatorId,
}: {
  patientId: string;
  coordinatorId: string;
}): Promise<Patient> => {
  return apiClient.patch(`/patients/${patientId}/coordinator`, { coordinatorId });
};

export const uploadPatientDocument = async ({
  patientId,
  file,
  documentType,
}: {
  patientId: string;
  file: File;
  documentType: string;
}): Promise<any> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', documentType);

  return apiClient.post(`/patients/${patientId}/documents`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getPatientDocuments = async (patientId: string): Promise<any[]> => {
  return apiClient.get(`/patients/${patientId}/documents`);
};
