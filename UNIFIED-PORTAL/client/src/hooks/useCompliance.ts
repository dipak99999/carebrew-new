import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';

// Credential Types
export interface Credential {
  id: string;
  credentialNumber: string;
  type: 'hospital' | 'doctor';
  hospitalId?: string;
  doctorId?: string;
  name: string;
  issuingAuthority: string;
  credentialId: string;
  issueDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'suspended' | 'revoked' | 'pending_renewal';
  documentUrl?: string;
  blockchainHash?: string;
  isVerified: boolean;
  verificationDate?: string;
  verificationNotes?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCredentialDto {
  type: 'hospital' | 'doctor';
  hospitalId?: string;
  doctorId?: string;
  name: string;
  issuingAuthority: string;
  credentialId: string;
  issueDate: string;
  expiryDate: string;
  documentUrl?: string;
  blockchainHash?: string;
  notes?: string;
}

export interface VerifyCredentialDto {
  isVerified: boolean;
  verificationNotes?: string;
}

export interface ComplianceScore {
  overallScore: number;
  categories: {
    credentials: {
      score: number;
      total: number;
      verified: number;
      expired: number;
      pendingRenewal: number;
    };
    documentation: {
      score: number;
      complete: number;
      incomplete: number;
      missing: number;
    };
    auditCompliance: {
      score: number;
      hipaaLogs: number;
      securityIncidents: number;
    };
  };
  recommendations: Array<{
    category: string;
    priority: 'high' | 'medium' | 'low';
    message: string;
  }>;
}

// Backend response structure for credentials list
interface CredentialsListResponse {
  data: Credential[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Get all credentials
export const useCredentials = (filters?: { type?: string; status?: string; doctorId?: string }) => {
  return useQuery({
    queryKey: ['credentials', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.doctorId) params.append('doctorId', filters.doctorId);

      const response = await apiClient.get<ApiResponse<CredentialsListResponse>>(`/compliance/credentials?${params.toString()}`);
      // Backend returns { success, data: { data, total, ... }, timestamp }
      const backendData = response.data.data;
      return backendData?.data || [];
    },
  });
};

// Get single credential
export const useCredential = (id: string) => {
  return useQuery({
    queryKey: ['credential', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Credential>>(`/compliance/credentials/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Create credential
export const useCreateCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCredentialDto) => {
      const response = await apiClient.post<ApiResponse<Credential>>('/compliance/credentials', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['compliance-score'] });
      toast.success('Credential created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create credential');
    },
  });
};

// Update credential
export const useUpdateCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CreateCredentialDto> }) => {
      const response = await apiClient.put<ApiResponse<Credential>>(`/compliance/credentials/${id}`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['credential', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['compliance-score'] });
      toast.success('Credential updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update credential');
    },
  });
};

// Verify credential
export const useVerifyCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: VerifyCredentialDto }) => {
      const response = await apiClient.post<ApiResponse<Credential>>(`/compliance/credentials/${id}/verify`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['credential', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['compliance-score'] });
      toast.success('Credential verification updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to verify credential');
    },
  });
};

// Delete credential
export const useDeleteCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/compliance/credentials/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['compliance-score'] });
      toast.success('Credential deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete credential');
    },
  });
};

// Get expiring credentials
export const useExpiringCredentials = (daysThreshold: number = 30) => {
  return useQuery({
    queryKey: ['expiring-credentials', daysThreshold],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Credential[]>>(`/compliance/credentials/expiring?days=${daysThreshold}`);
      return response.data.data;
    },
  });
};

// Get compliance score
export const useComplianceScore = () => {
  return useQuery({
    queryKey: ['compliance-score'],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<ComplianceScore>>('/compliance/statistics');
      return response.data.data;
    },
  });
};

// Get compliance checklist
export const useComplianceChecklist = () => {
  return useQuery({
    queryKey: ['compliance-checklist'],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<any>>('/compliance/statistics');
      return response.data.data;
    },
  });
};

// Generate compliance report
export const useGenerateComplianceReport = () => {
  return useMutation({
    mutationFn: async (filters?: { startDate?: string; endDate?: string }) => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get(`/compliance/report?${params.toString()}`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `compliance-report-${new Date().toISOString()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return response.data;
    },
    onSuccess: () => {
      toast.success('Compliance report generated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to generate report');
    },
  });
};
