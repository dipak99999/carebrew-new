import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';

// Medical History Types
export interface MedicalHistory {
  id: string;
  patientId: string;
  recordDate: string;
  recordType: 'diagnosis' | 'prescription' | 'lab_result' | 'imaging' | 'procedure' | 'note';
  title: string;
  description: string;
  doctorId?: string;
  attachments?: string[];
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMedicalHistoryDto {
  patientId: string;
  recordDate: string;
  recordType: 'diagnosis' | 'prescription' | 'lab_result' | 'imaging' | 'procedure' | 'note';
  title: string;
  description: string;
  doctorId?: string;
  metadata?: any;
}

// Document Types
export interface Document {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  filePath: string;
  category: string;
  description?: string;
  uploadedById: string;
  associatedEntityType?: string;
  associatedEntityId?: string;
  tags?: string[];
  isPublic: boolean;
  accessLevel: 'public' | 'internal' | 'restricted' | 'confidential';
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

// Audit Log Types
export interface AuditLog {
  id: string;
  userId?: string;
  userEmail?: string;
  userRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  httpMethod?: string;
  endpoint?: string;
  ipAddress?: string;
  userAgent?: string;
  status: 'success' | 'failure' | 'error' | 'warning';
  isHipaaRelevant: boolean;
  dataAccessReason?: string;
  description?: string;
  createdAt: string;
}

export interface AuditFilters {
  userId?: string;
  entityType?: string;
  action?: string;
  status?: string;
  isHipaaRelevant?: boolean;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Get medical history for a patient
export const useMedicalHistory = (patientId: string) => {
  return useQuery({
    queryKey: ['medical-history', patientId],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<MedicalHistory[]>>(`/records/medical-history/patient/${patientId}`);
      return response.data.data;
    },
    enabled: !!patientId,
  });
};

// Create medical history record
export const useCreateMedicalHistory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateMedicalHistoryDto) => {
      const response = await apiClient.post<ApiResponse<MedicalHistory>>('/records/medical-history', data);
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['medical-history', data.patientId] });
      toast.success('Medical record created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create medical record');
    },
  });
};

// Get documents
export const useDocuments = (filters?: { category?: string; entityType?: string; entityId?: string }) => {
  return useQuery({
    queryKey: ['documents', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.entityType) params.append('entityType', filters.entityType);
      if (filters?.entityId) params.append('entityId', filters.entityId);

      const response = await apiClient.get<ApiResponse<Document[]>>(`/records/documents?${params.toString()}`);
      return response.data.data;
    },
  });
};

// Upload document
export const useUploadDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiClient.post<ApiResponse<Document>>('/records/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document uploaded successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to upload document');
    },
  });
};

// Delete document
export const useDeleteDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/records/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete document');
    },
  });
};

// Get audit logs
export const useAuditLogs = (filters?: AuditFilters) => {
  return useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.userId) params.append('userId', filters.userId);
      if (filters?.entityType) params.append('entityType', filters.entityType);
      if (filters?.action) params.append('action', filters.action);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.isHipaaRelevant !== undefined) params.append('isHipaaRelevant', filters.isHipaaRelevant.toString());
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<AuditLog[]>>(`/audit?${params.toString()}`);
      return response.data;
    },
  });
};

// Get PHI access logs
export const usePHIAccessLogs = (filters?: Omit<AuditFilters, 'isHipaaRelevant'>) => {
  return useQuery({
    queryKey: ['phi-access-logs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.userId) params.append('userId', filters.userId);
      if (filters?.entityType) params.append('entityType', filters.entityType);
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<AuditLog[]>>(`/audit/phi-access?${params.toString()}`);
      return response.data;
    },
  });
};

// Export audit trail
export const useExportAuditTrail = () => {
  return useMutation({
    mutationFn: async (filters?: AuditFilters) => {
      const params = new URLSearchParams();
      if (filters?.userId) params.append('userId', filters.userId);
      if (filters?.entityType) params.append('entityType', filters.entityType);
      if (filters?.action) params.append('action', filters.action);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get(`/audit/export?${params.toString()}`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `audit-trail-${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return response.data;
    },
    onSuccess: () => {
      toast.success('Audit trail exported successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to export audit trail');
    },
  });
};

// Get audit statistics
export const useAuditStatistics = (filters?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['audit-statistics', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get<ApiResponse<any>>(`/audit/statistics?${params.toString()}`);
      return response.data.data;
    },
  });
};
