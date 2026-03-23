import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';

// Invoice Types
export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  treatmentId?: string;
  invoiceDate: string;
  dueDate: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  status: string;
  description?: string;
  lineItems?: any;
  paymentMethod?: string;
  paymentReference?: string;
  paymentNotes?: string;
  sentDate?: string;
  viewedDate?: string;
  paidDate?: string;
  paymentTransactions?: any;
  insuranceClaimId?: string;
  patientResponsibility?: number;
  receiptUrl?: string;
  pdfUrl?: string;
  terms?: string;
  notes?: string;
  internalNotes?: string;
  createdById?: string;
  updatedById?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceDto {
  patientId: string;
  treatmentId?: string;
  invoiceDate: string;
  dueDate: string;
  lineItems: any;
  description?: string;
  discountAmount?: number;
  taxAmount?: number;
  insuranceClaimId?: string;
  patientResponsibility?: number;
  terms?: string;
  notes?: string;
  internalNotes?: string;
}

export interface RecordPaymentDto {
  amount: number;
  paymentMethod: string;
  paymentReference?: string;
  paymentNotes?: string;
}

// Insurance Claim Types
export interface InsuranceClaim {
  id: string;
  claimNumber: string;
  patientId: string;
  invoiceId?: string;
  treatmentId?: string;
  insuranceProvider: string;
  policyNumber: string;
  policyHolderName: string;
  policyHolderRelation?: string;
  groupNumber?: string;
  claimAmount: number;
  approvedAmount?: number;
  status: string;
  submittedDate?: string;
  submittedById?: string;
  submissionMethod?: string;
  reviewedDate?: string;
  approvedDate?: string;
  rejectionReason?: string;
  diagnosisCodes?: string[];
  procedureCodes?: string[];
  notes?: string;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateClaimDto {
  patientId: string;
  invoiceId?: string;
  treatmentId?: string;
  insuranceProvider: string;
  policyNumber: string;
  policyHolderName: string;
  policyHolderRelation?: string;
  groupNumber?: string;
  claimAmount: number;
  diagnosisCodes?: string[];
  procedureCodes?: string[];
  notes?: string;
}

// Get all invoices
export const useInvoices = (filters?: any) => {
  return useQuery({
    queryKey: ['invoices', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.patientId) params.append('patientId', filters.patientId);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<Invoice[]>>(`/billing/invoices?${params.toString()}`);
      return response.data;
    },
  });
};

// Get single invoice
export const useInvoice = (id: string) => {
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Invoice>>(`/billing/invoices/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Create invoice
export const useCreateInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateInvoiceDto) => {
      const response = await apiClient.post<ApiResponse<Invoice>>('/billing/invoices', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Invoice created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create invoice');
    },
  });
};

// Update invoice
export const useUpdateInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CreateInvoiceDto> }) => {
      const response = await apiClient.patch<ApiResponse<Invoice>>(`/billing/invoices/${id}`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoice', variables.id] });
      toast.success('Invoice updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update invoice');
    },
  });
};

// Record payment
export const useRecordPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ invoiceId, data }: { invoiceId: string; data: RecordPaymentDto }) => {
      const response = await apiClient.post<ApiResponse<Invoice>>(`/billing/invoices/${invoiceId}/payment`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoice', variables.invoiceId] });
      toast.success('Payment recorded successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to record payment');
    },
  });
};

// Send invoice
export const useSendInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await apiClient.post<ApiResponse<Invoice>>(`/billing/invoices/${invoiceId}/send`);
      return response.data.data;
    },
    onSuccess: (_, invoiceId) => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoice', invoiceId] });
      toast.success('Invoice sent successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send invoice');
    },
  });
};

// Get all insurance claims
export const useInsuranceClaims = (filters?: any) => {
  return useQuery({
    queryKey: ['insurance-claims', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.patientId) params.append('patientId', filters.patientId);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<InsuranceClaim[]>>(`/billing/claims?${params.toString()}`);
      return response.data;
    },
  });
};

// Get single insurance claim
export const useInsuranceClaim = (id: string) => {
  return useQuery({
    queryKey: ['insurance-claim', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<InsuranceClaim>>(`/billing/claims/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Create insurance claim
export const useCreateClaim = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateClaimDto) => {
      const response = await apiClient.post<ApiResponse<InsuranceClaim>>('/billing/claims', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurance-claims'] });
      toast.success('Insurance claim created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create claim');
    },
  });
};

// Submit claim
export const useSubmitClaim = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (claimId: string) => {
      const response = await apiClient.post<ApiResponse<InsuranceClaim>>(`/billing/claims/${claimId}/submit`);
      return response.data.data;
    },
    onSuccess: (_, claimId) => {
      queryClient.invalidateQueries({ queryKey: ['insurance-claims'] });
      queryClient.invalidateQueries({ queryKey: ['insurance-claim', claimId] });
      toast.success('Claim submitted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit claim');
    },
  });
};

// Approve claim
export const useApproveClaim = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, approvedAmount }: { id: string; approvedAmount: number }) => {
      const response = await apiClient.post<ApiResponse<InsuranceClaim>>(`/billing/claims/${id}/process`, { approvedAmount });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['insurance-claims'] });
      queryClient.invalidateQueries({ queryKey: ['insurance-claim', variables.id] });
      toast.success('Claim approved successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve claim');
    },
  });
};

// Get revenue reports
export const useRevenueReports = (filters?: { startDate?: string; endDate?: string }) => {
  return useQuery({
    queryKey: ['revenue-reports', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await apiClient.get<ApiResponse<any>>(`/billing/reports/revenue?${params.toString()}`);
      return response.data.data;
    },
  });
};
