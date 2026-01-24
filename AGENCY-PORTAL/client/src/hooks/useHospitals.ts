import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as hospitalsApi from '@/api/hospitals';
import { HospitalFilters, CreateHospitalDto, UpdateHospitalDto } from '@/types/api';

// Query keys
export const hospitalKeys = {
  all: ['hospitals'] as const,
  lists: () => [...hospitalKeys.all, 'list'] as const,
  list: (filters?: HospitalFilters) => [...hospitalKeys.lists(), filters] as const,
  details: () => [...hospitalKeys.all, 'detail'] as const,
  detail: (id: string) => [...hospitalKeys.details(), id] as const,
  performance: (id: string) => [...hospitalKeys.all, 'performance', id] as const,
};

// Queries
export function useHospitals(filters?: HospitalFilters) {
  return useQuery({
    queryKey: hospitalKeys.list(filters),
    queryFn: () => hospitalsApi.getHospitals(filters),
  });
}

export function useHospital(id: string | undefined) {
  return useQuery({
    queryKey: hospitalKeys.detail(id!),
    queryFn: () => hospitalsApi.getHospital(id!),
    enabled: !!id,
  });
}

export function useHospitalPerformance(id: string | undefined) {
  return useQuery({
    queryKey: hospitalKeys.performance(id!),
    queryFn: () => hospitalsApi.getHospitalPerformance(id!),
    enabled: !!id,
  });
}

// Mutations
export function useCreateHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateHospitalDto) => hospitalsApi.createHospital(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.lists() });
      toast.success('Hospital created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create hospital');
    },
  });
}

export function useUpdateHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateHospitalDto }) =>
      hospitalsApi.updateHospital({ id, data }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hospitalKeys.detail(data.id) });
      toast.success('Hospital updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update hospital');
    },
  });
}

export function useDeleteHospital() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hospitalsApi.deleteHospital(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hospitalKeys.lists() });
      toast.success('Hospital deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete hospital');
    },
  });
}

export function useSendHospitalInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      hospitalId,
      patientId,
      message,
    }: {
      hospitalId: string;
      patientId: string;
      message: string;
    }) => hospitalsApi.sendHospitalInquiry({ hospitalId, patientId, message }),
    onSuccess: () => {
      toast.success('Inquiry sent successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send inquiry');
    },
  });
}
