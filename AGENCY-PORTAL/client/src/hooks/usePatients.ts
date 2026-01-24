import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as patientsApi from '@/api/patients';
import { PatientFilters, CreatePatientDto, UpdatePatientDto } from '@/types/api';

// Query keys
export const patientKeys = {
  all: ['patients'] as const,
  lists: () => [...patientKeys.all, 'list'] as const,
  list: (filters?: PatientFilters) => [...patientKeys.lists(), filters] as const,
  details: () => [...patientKeys.all, 'detail'] as const,
  detail: (id: string) => [...patientKeys.details(), id] as const,
  documents: (id: string) => [...patientKeys.all, 'documents', id] as const,
};

// Queries
export function usePatients(filters?: PatientFilters) {
  return useQuery({
    queryKey: patientKeys.list(filters),
    queryFn: () => patientsApi.getPatients(filters),
  });
}

export function usePatient(id: string | undefined) {
  return useQuery({
    queryKey: patientKeys.detail(id!),
    queryFn: () => patientsApi.getPatient(id!),
    enabled: !!id,
  });
}

export function usePatientDocuments(patientId: string | undefined) {
  return useQuery({
    queryKey: patientKeys.documents(patientId!),
    queryFn: () => patientsApi.getPatientDocuments(patientId!),
    enabled: !!patientId,
  });
}

// Mutations
export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePatientDto) => patientsApi.createPatient(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
      toast.success('Patient created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create patient');
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePatientDto }) =>
      patientsApi.updatePatient({ id, data }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
      queryClient.invalidateQueries({ queryKey: patientKeys.detail(data.id) });
      toast.success('Patient updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update patient');
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsApi.deletePatient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
      toast.success('Patient deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete patient');
    },
  });
}

export function useAssignCoordinator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ patientId, coordinatorId }: { patientId: string; coordinatorId: string }) =>
      patientsApi.assignCoordinator({ patientId, coordinatorId }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
      queryClient.invalidateQueries({ queryKey: patientKeys.detail(data.id) });
      toast.success('Coordinator assigned successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to assign coordinator');
    },
  });
}

export function useUploadPatientDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      patientId,
      file,
      documentType,
    }: {
      patientId: string;
      file: File;
      documentType: string;
    }) => patientsApi.uploadPatientDocument({ patientId, file, documentType }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.documents(variables.patientId) });
      toast.success('Document uploaded successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to upload document');
    },
  });
}
