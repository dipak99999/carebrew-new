import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as billingApi from '@/api/billing';
import { BillingFilters } from '@/types/api';

// Query keys
export const billingKeys = {
  all: ['billing'] as const,
  invoices: () => [...billingKeys.all, 'invoices'] as const,
  invoice: (id: string) => [...billingKeys.invoices(), id] as const,
  invoiceList: (filters?: BillingFilters) => [...billingKeys.invoices(), 'list', filters] as const,
  payments: () => [...billingKeys.all, 'payments'] as const,
  payment: (id: string) => [...billingKeys.payments(), id] as const,
  paymentList: (filters?: BillingFilters) => [...billingKeys.payments(), 'list', filters] as const,
  commissions: () => [...billingKeys.all, 'commissions'] as const,
  commission: (id: string) => [...billingKeys.commissions(), id] as const,
  commissionList: (filters?: BillingFilters) =>
    [...billingKeys.commissions(), 'list', filters] as const,
  revenueReport: (params: { startDate: string; endDate: string }) =>
    [...billingKeys.all, 'revenue-report', params] as const,
  commissionReport: (params: { startDate: string; endDate: string }) =>
    [...billingKeys.all, 'commission-report', params] as const,
};

// Invoice Queries
export function useInvoices(filters?: BillingFilters) {
  return useQuery({
    queryKey: billingKeys.invoiceList(filters),
    queryFn: () => billingApi.getInvoices(filters),
  });
}

export function useInvoice(id: string | undefined) {
  return useQuery({
    queryKey: billingKeys.invoice(id!),
    queryFn: () => billingApi.getInvoice(id!),
    enabled: !!id,
  });
}

// Payment Queries
export function usePayments(filters?: BillingFilters) {
  return useQuery({
    queryKey: billingKeys.paymentList(filters),
    queryFn: () => billingApi.getPayments(filters),
  });
}

export function usePayment(id: string | undefined) {
  return useQuery({
    queryKey: billingKeys.payment(id!),
    queryFn: () => billingApi.getPayment(id!),
    enabled: !!id,
  });
}

// Commission Queries
export function useCommissions(filters?: BillingFilters) {
  return useQuery({
    queryKey: billingKeys.commissionList(filters),
    queryFn: () => billingApi.getCommissions(filters),
  });
}

export function useCommission(id: string | undefined) {
  return useQuery({
    queryKey: billingKeys.commission(id!),
    queryFn: () => billingApi.getCommission(id!),
    enabled: !!id,
  });
}

// Report Queries
export function useRevenueReport(params: { startDate: string; endDate: string }) {
  return useQuery({
    queryKey: billingKeys.revenueReport(params),
    queryFn: () => billingApi.getRevenueReport(params),
  });
}

export function useCommissionReport(params: { startDate: string; endDate: string }) {
  return useQuery({
    queryKey: billingKeys.commissionReport(params),
    queryFn: () => billingApi.getCommissionReport(params),
  });
}

// Invoice Mutations
export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      toast.success('Invoice created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create invoice');
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.updateInvoice,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      queryClient.invalidateQueries({ queryKey: billingKeys.invoice(data.id) });
      toast.success('Invoice updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update invoice');
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.deleteInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      toast.success('Invoice deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete invoice');
    },
  });
}

export function useSendInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.sendInvoice,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      queryClient.invalidateQueries({ queryKey: billingKeys.invoice(data.id) });
      toast.success('Invoice sent successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send invoice');
    },
  });
}

export function useMarkInvoicePaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.markInvoicePaid,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      queryClient.invalidateQueries({ queryKey: billingKeys.invoice(data.id) });
      toast.success('Invoice marked as paid');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to mark invoice as paid');
    },
  });
}

// Payment Mutations
export function useRecordPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.recordPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.payments() });
      queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      toast.success('Payment recorded successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to record payment');
    },
  });
}

// Commission Mutations
export function useMarkCommissionPaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billingApi.markCommissionPaid,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.commissions() });
      queryClient.invalidateQueries({ queryKey: billingKeys.commission(data.id) });
      toast.success('Commission marked as paid');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to mark commission as paid');
    },
  });
}
