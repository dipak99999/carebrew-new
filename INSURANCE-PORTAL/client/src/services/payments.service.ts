import apiClient from '@/lib/api-client';
import { ApiResponse, PaginatedResponse, Payment, PaymentFilters, ProcessPaymentData } from '@/types';

export const paymentsService = {
  // Get all payments with filters
  async getPayments(filters?: PaymentFilters): Promise<PaginatedResponse<Payment>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v) => params.append(key, v.toString()));
          } else {
            params.append(key, value.toString());
          }
        }
      });
    }

    return apiClient.get(`/payments?${params.toString()}`);
  },

  // Get payment by ID
  async getPaymentById(id: string): Promise<ApiResponse<Payment>> {
    return apiClient.get(`/payments/${id}`);
  },

  // Create payment
  async createPayment(data: { claimId: string; amount: number }): Promise<ApiResponse<Payment>> {
    return apiClient.post('/payments', data);
  },

  // Process payment
  async processPayment(id: string, data: ProcessPaymentData): Promise<ApiResponse<Payment>> {
    return apiClient.post(`/payments/${id}/process`, data);
  },

  // Schedule payment
  async schedulePayment(id: string, scheduledDate: string): Promise<ApiResponse<Payment>> {
    return apiClient.post(`/payments/${id}/schedule`, { scheduledDate });
  },

  // Reconcile payment
  async reconcilePayment(
    id: string,
    data: { transactionId: string; reconciledAmount: number }
  ): Promise<ApiResponse<Payment>> {
    return apiClient.post(`/payments/${id}/reconcile`, data);
  },

  // Get payment queue
  async getQueue(): Promise<ApiResponse<Payment[]>> {
    return apiClient.get('/payments/queue');
  },

  // Get scheduled payments
  async getScheduled(): Promise<ApiResponse<Payment[]>> {
    return apiClient.get('/payments/scheduled');
  },

  // Batch process payments
  async batchProcess(paymentIds: string[]): Promise<ApiResponse<{ processed: number; failed: number }>> {
    return apiClient.post('/payments/batch-process', { paymentIds });
  },

  // Cancel payment
  async cancelPayment(id: string, reason: string): Promise<ApiResponse<Payment>> {
    return apiClient.post(`/payments/${id}/cancel`, { reason });
  },

  // Get payment statistics
  async getStatistics(startDate?: string, endDate?: string): Promise<
    ApiResponse<{
      total: number;
      byStatus: Array<{ status: string; count: number }>;
      totalAmount: number;
      averageAmount: number;
    }>
  > {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    return apiClient.get(`/payments/statistics?${params.toString()}`);
  },
};
