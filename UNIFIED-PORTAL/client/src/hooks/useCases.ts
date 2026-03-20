import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { casesService } from '@/lib/api';
import type { QueryCasesDto, CreateCaseDto, UpdateCaseDto } from '@/lib/api';
import { toast } from 'sonner';

export const useCases = (query: QueryCasesDto = {}) => {
  return useQuery({
    queryKey: ['cases', query],
    queryFn: () => casesService.findAll(query),
  });
};

export const useCase = (id: string) => {
  return useQuery({
    queryKey: ['cases', id],
    queryFn: () => casesService.findOne(id),
    enabled: !!id,
  });
};

export const useCaseTimeline = (id: string) => {
  return useQuery({
    queryKey: ['cases', id, 'timeline'],
    queryFn: () => casesService.getTimeline(id),
    enabled: !!id,
  });
};

export const useCaseStats = () => {
  return useQuery({
    queryKey: ['cases', 'stats'],
    queryFn: () => casesService.getStats(),
  });
};

export const useCreateCase = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCaseDto) => casesService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      toast.success('Case created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create case');
    },
  });
};

export const useUpdateCase = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCaseDto }) =>
      casesService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['cases', variables.id] });
      toast.success('Case updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update case');
    },
  });
};

export const useAssignCase = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => casesService.assign(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['cases', id] });
      toast.success('Case assigned to you');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to assign case');
    },
  });
};

export const useUpdateCaseStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      casesService.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['cases', variables.id] });
      toast.success('Case status updated');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update status');
    },
  });
};
