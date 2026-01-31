import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';

// Treatment Proposal Types
export interface TreatmentProposal {
  id: string;
  proposalNumber: string;
  patientId: string;
  proposedByDoctorId: string;
  treatmentName: string;
  description: string;
  estimatedDuration: number;
  estimatedCost: number;
  costBreakdown?: any;
  urgencyLevel: 'routine' | 'urgent' | 'emergency';
  status: string;
  approvedByDoctorId?: string;
  approvedDate?: string;
  rejectionReason?: string;
  patientApprovalStatus?: string;
  patientApprovalDate?: string;
  validUntil?: string;
  terms?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProposalDto {
  patientId: string;
  treatmentName: string;
  description: string;
  estimatedDuration: number;
  estimatedCost: number;
  costBreakdown?: any;
  urgencyLevel: 'routine' | 'urgent' | 'emergency';
  validUntil?: string;
  terms?: string;
  notes?: string;
}

// Treatment Types
export interface Treatment {
  id: string;
  treatmentNumber: string;
  proposalId?: string;
  patientId: string;
  primaryDoctorId: string;
  treatmentName: string;
  description: string;
  admissionDate: string;
  plannedDischargeDate?: string;
  actualDischargeDate?: string;
  status: string;
  roomNumber?: string;
  bedNumber?: string;
  totalCost: number;
  notes?: string;
  dischargeSummary?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
  followUpInstructions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTreatmentDto {
  proposalId?: string;
  patientId: string;
  treatmentName: string;
  description: string;
  admissionDate: string;
  plannedDischargeDate?: string;
  roomNumber?: string;
  bedNumber?: string;
  totalCost: number;
  notes?: string;
}

export interface UpdateTreatmentDto extends Partial<CreateTreatmentDto> {
  status?: string;
  actualDischargeDate?: string;
  dischargeSummary?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
  followUpInstructions?: string;
}

// Get all treatment proposals
export const useTreatmentProposals = (filters?: any) => {
  return useQuery({
    queryKey: ['treatment-proposals', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.patientId) params.append('patientId', filters.patientId);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<TreatmentProposal[]>>(`/treatments/proposals?${params.toString()}`);
      return response.data;
    },
  });
};

// Get single proposal
export const useTreatmentProposal = (id: string) => {
  return useQuery({
    queryKey: ['treatment-proposal', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<TreatmentProposal>>(`/treatments/proposals/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Create treatment proposal
export const useCreateProposal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProposalDto) => {
      const response = await apiClient.post<ApiResponse<TreatmentProposal>>('/treatments/proposals', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-proposals'] });
      toast.success('Treatment proposal created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create proposal');
    },
  });
};

// Approve proposal
export const useApproveProposal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post<ApiResponse<TreatmentProposal>>(`/treatments/proposals/${id}/approve`);
      return response.data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['treatment-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['treatment-proposal', id] });
      toast.success('Proposal approved successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve proposal');
    },
  });
};

// Reject proposal
export const useRejectProposal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const response = await apiClient.post<ApiResponse<TreatmentProposal>>(`/treatments/proposals/${id}/reject`, { reason });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['treatment-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['treatment-proposal', variables.id] });
      toast.success('Proposal rejected');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reject proposal');
    },
  });
};

// Get all treatments
export const useTreatments = (filters?: any) => {
  return useQuery({
    queryKey: ['treatments', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.patientId) params.append('patientId', filters.patientId);
      if (filters?.doctorId) params.append('doctorId', filters.doctorId);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<Treatment[]>>(`/treatments?${params.toString()}`);
      return response.data;
    },
  });
};

// Get single treatment
export const useTreatment = (id: string) => {
  return useQuery({
    queryKey: ['treatment', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Treatment>>(`/treatments/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Create treatment
export const useCreateTreatment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTreatmentDto) => {
      const response = await apiClient.post<ApiResponse<Treatment>>('/treatments', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatments'] });
      toast.success('Treatment created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create treatment');
    },
  });
};

// Update treatment
export const useUpdateTreatment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTreatmentDto }) => {
      const response = await apiClient.patch<ApiResponse<Treatment>>(`/treatments/${id}`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['treatments'] });
      queryClient.invalidateQueries({ queryKey: ['treatment', variables.id] });
      toast.success('Treatment updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update treatment');
    },
  });
};

// Discharge patient
export const useDischargeTreatment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { dischargeSummary: string; followUpRequired?: boolean; followUpDate?: string; followUpInstructions?: string } }) => {
      const response = await apiClient.post<ApiResponse<Treatment>>(`/treatments/${id}/discharge`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['treatments'] });
      queryClient.invalidateQueries({ queryKey: ['treatment', variables.id] });
      toast.success('Patient discharged successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to discharge patient');
    },
  });
};
