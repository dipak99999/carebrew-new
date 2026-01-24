import apiClient from '@/lib/api-client';
import {
  Invoice,
  Payment,
  Commission,
  BillingFilters,
  PaginatedResponse,
} from '@/types/api';

// Invoices
export const getInvoices = async (
  params?: BillingFilters
): Promise<PaginatedResponse<Invoice>> => {
  return apiClient.get('/billing/invoices', { params });
};

export const getInvoice = async (id: string): Promise<Invoice> => {
  return apiClient.get(`/billing/invoices/${id}`);
};

export const createInvoice = async (data: {
  patientId: string;
  hospitalId?: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
  dueDate?: string;
}): Promise<Invoice> => {
  return apiClient.post('/billing/invoices', data);
};

export const updateInvoice = async ({
  id,
  data,
}: {
  id: string;
  data: Partial<Invoice>;
}): Promise<Invoice> => {
  return apiClient.patch(`/billing/invoices/${id}`, data);
};

export const deleteInvoice = async (id: string): Promise<void> => {
  return apiClient.delete(`/billing/invoices/${id}`);
};

export const sendInvoice = async (id: string): Promise<Invoice> => {
  return apiClient.post(`/billing/invoices/${id}/send`);
};

export const markInvoicePaid = async (id: string): Promise<Invoice> => {
  return apiClient.post(`/billing/invoices/${id}/mark-paid`);
};

// Payments
export const getPayments = async (
  params?: BillingFilters
): Promise<PaginatedResponse<Payment>> => {
  return apiClient.get('/billing/payments', { params });
};

export const getPayment = async (id: string): Promise<Payment> => {
  return apiClient.get(`/billing/payments/${id}`);
};

export const recordPayment = async (data: {
  invoiceId: string;
  amount: number;
  paymentMethod?: string;
  transactionId?: string;
}): Promise<Payment> => {
  return apiClient.post('/billing/payments', data);
};

// Commissions
export const getCommissions = async (
  params?: BillingFilters
): Promise<PaginatedResponse<Commission>> => {
  return apiClient.get('/billing/commissions', { params });
};

export const getCommission = async (id: string): Promise<Commission> => {
  return apiClient.get(`/billing/commissions/${id}`);
};

export const markCommissionPaid = async (id: string): Promise<Commission> => {
  return apiClient.post(`/billing/commissions/${id}/mark-paid`);
};

// Reports
export const getRevenueReport = async (params: {
  startDate: string;
  endDate: string;
}): Promise<any> => {
  return apiClient.get('/billing/reports/revenue', { params });
};

export const getCommissionReport = async (params: {
  startDate: string;
  endDate: string;
}): Promise<any> => {
  return apiClient.get('/billing/reports/commission', { params });
};
