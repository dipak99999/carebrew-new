import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { treatmentPlansService } from '@/lib/api/treatment-plans.service';
import type { CreateTreatmentPlanDto, UpdateTreatmentPlanDto } from '@/lib/api/treatment-plans.service';
import { toast } from 'sonner';

export const useTreatmentPlans = (query: any = {}) => {
  return useQuery({
    queryKey: ['treatment-plans', query],
    queryFn: () => treatmentPlansService.findAll(query),
  });
};

export const useTreatmentPlan = (id: string) => {
  return useQuery({
    queryKey: ['treatment-plans', id],
    queryFn: () => treatmentPlansService.findOne(id),
    enabled: !!id,
  });
};

export const useTreatmentPlanStats = () => {
  return useQuery({
    queryKey: ['treatment-plans', 'stats'],
    queryFn: () => treatmentPlansService.getStats(),
  });
};

export const useTreatmentPlanTemplates = () => {
  return useQuery({
    queryKey: ['treatment-plans', 'templates'],
    queryFn: () => treatmentPlansService.getTemplates(),
  });
};

export const useCreateTreatmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTreatmentPlanDto) => treatmentPlansService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      toast.success('Treatment plan created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create treatment plan');
    },
  });
};

export const useUpdateTreatmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTreatmentPlanDto }) =>
      treatmentPlansService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      queryClient.invalidateQueries({ queryKey: ['treatment-plans', variables.id] });
      toast.success('Treatment plan updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update treatment plan');
    },
  });
};

export const useDeleteTreatmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => treatmentPlansService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      toast.success('Treatment plan deleted');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete treatment plan');
    },
  });
};

export const useSendTreatmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => treatmentPlansService.send(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      queryClient.invalidateQueries({ queryKey: ['treatment-plans', id] });
      toast.success('Treatment plan sent to patient');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to send treatment plan');
    },
  });
};

export const useDuplicateTreatmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => treatmentPlansService.duplicate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      toast.success('Treatment plan duplicated');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to duplicate treatment plan');
    },
  });
};

export const useCreateFromTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, patientCaseId }: { templateId: string; patientCaseId: string }) =>
      treatmentPlansService.createFromTemplate(templateId, patientCaseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      toast.success('Treatment plan created from template');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create from template');
    },
  });
};

export const useAnchorTreatmentPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => treatmentPlansService.anchorToBlockchain(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['treatment-plans'] });
      queryClient.invalidateQueries({ queryKey: ['treatment-plans', id] });
      toast.success('Treatment plan anchored to blockchain');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to anchor to blockchain');
    },
  });
};
