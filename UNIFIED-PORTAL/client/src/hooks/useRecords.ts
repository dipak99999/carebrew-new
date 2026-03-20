import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recordsService } from '@/lib/api/records.service';
import type { UpdateRecordDto } from '@/lib/api/records.service';
import { toast } from 'sonner';

export const useRecords = (query: any = {}) => {
  return useQuery({
    queryKey: ['records', query],
    queryFn: () => recordsService.findAll(query),
  });
};

export const useRecord = (id: string) => {
  return useQuery({
    queryKey: ['records', id],
    queryFn: () => recordsService.findOne(id),
    enabled: !!id,
  });
};

export const useCaseRecords = (caseId: string) => {
  return useQuery({
    queryKey: ['records', 'case', caseId],
    queryFn: () => recordsService.findByCase(caseId),
    enabled: !!caseId,
  });
};

export const useRecordStats = () => {
  return useQuery({
    queryKey: ['records', 'stats'],
    queryFn: () => recordsService.getStats(),
  });
};

export const useUploadRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => recordsService.upload(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      toast.success('Record uploaded successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to upload record');
    },
  });
};

export const useUpdateRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRecordDto }) =>
      recordsService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['records', variables.id] });
      toast.success('Record updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update record');
    },
  });
};

export const useDeleteRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => recordsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      toast.success('Record deleted');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete record');
    },
  });
};

export const useMarkRecordAsReviewed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => recordsService.markAsReviewed(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['records', id] });
      toast.success('Record marked as reviewed');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to mark as reviewed');
    },
  });
};

export const useVerifyRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => recordsService.verify(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['records', id] });
      toast.success('Record verified');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to verify record');
    },
  });
};

export const useDownloadRecord = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const blob = await recordsService.download(id);
      return { id, blob };
    },
    onSuccess: ({ blob }) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'record';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to download record');
    },
  });
};

export const useRequestAdditionalRecords = () => {
  return useMutation({
    mutationFn: ({ caseId, request }: { caseId: string; request: { types: string[]; notes?: string } }) =>
      recordsService.requestAdditionalRecords(caseId, request),
    onSuccess: () => {
      toast.success('Additional records requested');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to request records');
    },
  });
};

export const useAnchorRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => recordsService.anchorToBlockchain(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['records', id] });
      toast.success('Record anchored to blockchain');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to anchor to blockchain');
    },
  });
};

// Re-export Hospital Admin record hooks
export { useMedicalHistory, useCreateMedicalHistory, useDocuments, useUploadDocument, useDeleteDocument, useAuditLogs, usePHIAccessLogs, useExportAuditTrail, useAuditStatistics } from "./ha-useRecords";
export type { MedicalHistory, Document, AuditLog, AuditFilters } from "./ha-useRecords";

