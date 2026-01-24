import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as treatmentsApi from '@/api/treatments';
import { TreatmentFilters, CreateTreatmentDto, UpdateTreatmentDto } from '@/types/api';

// Query keys
export const treatmentKeys = {
  all: ['treatments'] as const,
  lists: () => [...treatmentKeys.all, 'list'] as const,
  list: (filters?: TreatmentFilters) => [...treatmentKeys.lists(), filters] as const,
  details: () => [...treatmentKeys.all, 'detail'] as const,
  detail: (id: string) => [...treatmentKeys.details(), id] as const,
};

// Queries
export function useTreatments(filters?: TreatmentFilters) {
  return useQuery({
    queryKey: treatmentKeys.list(filters),
    queryFn: () => treatmentsApi.getTreatments(filters),
  });
}

export function useTreatment(id: string | undefined) {
  return useQuery({
    queryKey: treatmentKeys.detail(id!),
    queryFn: () => treatmentsApi.getTreatment(id!),
    enabled: !!id,
  });
}

// Mutations
export function useCreateTreatment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTreatmentDto) => treatmentsApi.createTreatment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: treatmentKeys.lists() });
      toast.success('Treatment created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create treatment');
    },
  });
}

export function useUpdateTreatment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTreatmentDto }) =>
      treatmentsApi.updateTreatment({ id, data }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: treatmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: treatmentKeys.detail(data.id) });
      toast.success('Treatment updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update treatment');
    },
  });
}

export function useDeleteTreatment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => treatmentsApi.deleteTreatment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: treatmentKeys.lists() });
      toast.success('Treatment deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete treatment');
    },
  });
}

export function useSendProposal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      treatmentId,
      proposal,
    }: {
      treatmentId: string;
      proposal: { description: string; cost: number; duration: number };
    }) => treatmentsApi.sendProposal({ treatmentId, proposal }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: treatmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: treatmentKeys.detail(data.id) });
      toast.success('Proposal sent successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send proposal');
    },
  });
}

export function useApproveProposal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (treatmentId: string) => treatmentsApi.approveProposal(treatmentId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: treatmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: treatmentKeys.detail(data.id) });
      toast.success('Proposal approved successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve proposal');
    },
  });
}

export function useCancelTreatment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ treatmentId, reason }: { treatmentId: string; reason?: string }) =>
      treatmentsApi.cancelTreatment({ treatmentId, reason }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: treatmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: treatmentKeys.detail(data.id) });
      toast.success('Treatment cancelled successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to cancel treatment');
    },
  });
}
