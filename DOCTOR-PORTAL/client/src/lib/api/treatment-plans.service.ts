import apiClient from './client';

export interface TreatmentItem {
  name: string;
  description?: string;
  cost: number;
  quantity?: number;
}

export interface CreateTreatmentPlanDto {
  patientCaseId: string;
  title: string;
  procedure: string;
  description?: string;
  items: TreatmentItem[];
  totalCost: number;
  estimatedDuration?: string;
  notes?: string;
}

export interface UpdateTreatmentPlanDto {
  title?: string;
  procedure?: string;
  description?: string;
  items?: TreatmentItem[];
  totalCost?: number;
  estimatedDuration?: string;
  notes?: string;
}

export interface TreatmentPlan {
  id: string;
  planNumber: string;
  patientCaseId: string;
  patientName: string;
  title: string;
  procedure: string;
  description?: string;
  items: TreatmentItem[];
  totalCost: number;
  status: 'draft' | 'sent' | 'approved' | 'revision_requested' | 'rejected' | 'expired';
  version: number;
  estimatedDuration?: string;
  notes?: string;
  isTemplate: boolean;
  blockchainHash?: string;
  sentAt?: string;
  approvedAt?: string;
  rejectedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTreatmentPlans {
  data: TreatmentPlan[];
  total: number;
  page: number;
  limit: number;
}

export interface TreatmentPlanStats {
  total: number;
  drafts: number;
  sent: number;
  approved: number;
  revisionRequested: number;
  rejected: number;
}

class TreatmentPlansService {
  async create(data: CreateTreatmentPlanDto): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>('/treatment-plans', data);
    return response.data;
  }

  async findAll(query: any = {}): Promise<PaginatedTreatmentPlans> {
    const response = await apiClient.get<PaginatedTreatmentPlans>('/treatment-plans', { params: query });
    return response.data;
  }

  async findOne(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.get<TreatmentPlan>(`/treatment-plans/${id}`);
    return response.data;
  }

  async update(id: string, data: UpdateTreatmentPlanDto): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatment-plans/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/treatment-plans/${id}`);
  }

  async send(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatment-plans/${id}/send`);
    return response.data;
  }

  async approve(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatment-plans/${id}/approve`);
    return response.data;
  }

  async reject(id: string, reason?: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatment-plans/${id}/reject`, { reason });
    return response.data;
  }

  async requestRevision(id: string, feedback: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatment-plans/${id}/request-revision`, { feedback });
    return response.data;
  }

  async duplicate(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>(`/treatment-plans/${id}/duplicate`);
    return response.data;
  }

  async getStats(): Promise<TreatmentPlanStats> {
    const response = await apiClient.get<TreatmentPlanStats>('/treatment-plans/stats');
    return response.data;
  }

  async getTemplates(): Promise<TreatmentPlan[]> {
    const response = await apiClient.get<TreatmentPlan[]>('/treatment-plans/templates');
    return response.data;
  }

  async createFromTemplate(templateId: string, patientCaseId: string): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>(`/treatment-plans/from-template/${templateId}`, { patientCaseId });
    return response.data;
  }

  async anchorToBlockchain(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>(`/treatment-plans/${id}/anchor`);
    return response.data;
  }
}

export const treatmentPlansService = new TreatmentPlansService();
