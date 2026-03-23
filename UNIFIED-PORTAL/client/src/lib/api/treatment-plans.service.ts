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
    const response = await apiClient.post<TreatmentPlan>('/treatments', data);
    return response.data;
  }

  async findAll(query: any = {}): Promise<PaginatedTreatmentPlans> {
    const response = await apiClient.get<PaginatedTreatmentPlans>('/treatments', { params: query });
    return response.data;
  }

  async findOne(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.get<TreatmentPlan>(`/treatments/${id}`);
    return response.data;
  }

  async update(id: string, data: UpdateTreatmentPlanDto): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatments/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/treatments/${id}`);
  }

  async send(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatments/${id}/send`);
    return response.data;
  }

  async approve(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatments/${id}/approve`);
    return response.data;
  }

  async reject(id: string, reason?: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatments/${id}/reject`, { reason });
    return response.data;
  }

  async requestRevision(id: string, feedback: string): Promise<TreatmentPlan> {
    const response = await apiClient.patch<TreatmentPlan>(`/treatments/${id}/request-revision`, { feedback });
    return response.data;
  }

  async duplicate(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>(`/treatments/${id}/duplicate`);
    return response.data;
  }

  async getStats(): Promise<TreatmentPlanStats> {
    const response = await apiClient.get<TreatmentPlanStats>('/treatments/statistics');
    return response.data;
  }

  async getTemplates(): Promise<TreatmentPlan[]> {
    const response = await apiClient.get<TreatmentPlan[]>('/treatments/templates');
    return response.data;
  }

  async createFromTemplate(templateId: string, patientCaseId: string): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>(`/treatments/from-template/${templateId}`, { patientCaseId });
    return response.data;
  }

  async anchorToBlockchain(id: string): Promise<TreatmentPlan> {
    const response = await apiClient.post<TreatmentPlan>(`/treatments/${id}/anchor`);
    return response.data;
  }
}

export const treatmentPlansService = new TreatmentPlansService();
