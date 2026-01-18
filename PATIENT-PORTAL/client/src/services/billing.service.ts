import { apiClient } from '@/lib/api-client'

export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'processing'

export interface Invoice {
  id: string
  invoiceNumber: string
  hospital: string
  procedure: string
  amount: number
  paidAmount: number
  date: string
  dueDate: string
  status: InvoiceStatus
  blockchainHash?: string
}

export interface InsuranceClaim {
  id: string
  claimNumber: string
  provider: string
  procedure: string
  claimAmount: number
  approvedAmount: number
  status: 'pending' | 'approved' | 'rejected' | 'processing'
  submittedDate: string
  processedDate?: string
  reason?: string
}

export interface PaymentMethod {
  id: string
  type: 'card' | 'bank' | 'insurance'
  name: string
  last4?: string
  expiry?: string
  isDefault: boolean
}

export interface MakePaymentDto {
  invoiceId: string
  amount: number
  paymentMethodId: string
}

export interface SubmitClaimDto {
  treatmentPlanId: string
  invoiceId: string
  claimAmount: number
  insuranceProvider: string
  documents: File[]
}

class BillingService {
  /**
   * Get all invoices for the current user
   */
  async getInvoices(): Promise<Invoice[]> {
    return apiClient.get('/billing/invoices')
  }

  /**
   * Get a specific invoice by ID
   */
  async getInvoice(id: string): Promise<Invoice> {
    return apiClient.get(`/billing/invoices/${id}`)
  }

  /**
   * Make a payment for an invoice
   */
  async makePayment(data: MakePaymentDto): Promise<Invoice> {
    return apiClient.post('/billing/payments', data)
  }

  /**
   * Get all insurance claims
   */
  async getClaims(): Promise<InsuranceClaim[]> {
    return apiClient.get('/billing/claims')
  }

  /**
   * Get a specific claim by ID
   */
  async getClaim(id: string): Promise<InsuranceClaim> {
    return apiClient.get(`/billing/claims/${id}`)
  }

  /**
   * Submit a new insurance claim
   */
  async submitClaim(data: SubmitClaimDto): Promise<InsuranceClaim> {
    const formData = new FormData()
    formData.append('treatmentPlanId', data.treatmentPlanId)
    formData.append('invoiceId', data.invoiceId)
    formData.append('claimAmount', data.claimAmount.toString())
    formData.append('insuranceProvider', data.insuranceProvider)

    data.documents.forEach((file) => {
      formData.append('documents', file)
    })

    return apiClient.post('/billing/claims', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  /**
   * Get payment methods
   */
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    return apiClient.get('/billing/payment-methods')
  }

  /**
   * Add a new payment method
   */
  async addPaymentMethod(data: Partial<PaymentMethod>): Promise<PaymentMethod> {
    return apiClient.post('/billing/payment-methods', data)
  }

  /**
   * Delete a payment method
   */
  async deletePaymentMethod(id: string): Promise<void> {
    return apiClient.delete(`/billing/payment-methods/${id}`)
  }

  /**
   * Set a payment method as default
   */
  async setDefaultPaymentMethod(id: string): Promise<PaymentMethod> {
    return apiClient.patch(`/billing/payment-methods/${id}/default`)
  }

  /**
   * Download invoice PDF
   */
  async downloadInvoice(id: string): Promise<Blob> {
    return apiClient.get(`/billing/invoices/${id}/download`, {
      responseType: 'blob',
    })
  }

  /**
   * Get billing statistics
   */
  async getStatistics(): Promise<{
    totalSpent: number
    totalPending: number
    totalOverdue: number
    invoiceCount: number
  }> {
    return apiClient.get('/billing/statistics')
  }
}

export const billingService = new BillingService()
