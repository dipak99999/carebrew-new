import { apiClient } from '@/lib/api-client';

export interface TreatmentPlan {
  id: string;
  procedure: string;
  diagnosis?: string;
  hospitalName: string;
  doctorName: string;
  proposedDate?: string;
  totalCost: number;
  currency: string;
  status: string;
  blockchainHash?: string;
  costBreakdown?: any;
  timeline?: any;
  createdAt: string;
  updatedAt: string;
}

class TreatmentsService {
  async getAll(): Promise<TreatmentPlan[]> {
    return apiClient.get('/treatments');
  }

  async getOne(id: string): Promise<TreatmentPlan> {
    return apiClient.get(`/treatments/${id}`);
  }
}

export const treatmentsService = new TreatmentsService();
