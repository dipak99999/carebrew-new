import apiClient from './client';

export interface CreateCaseDto {
  patientName: string;
  patientEmail: string;
  patientPhone?: string;
  caseTitle: string;
  urgency?: string;
  chiefComplaint?: string;
  symptoms?: string[];
  medicalHistory?: string;
}

export interface UpdateCaseDto {
  caseTitle?: string;
  status?: string;
  urgency?: string;
  chiefComplaint?: string;
  notes?: string;
}

export interface QueryCasesDto {
  status?: string;
  urgency?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface Case {
  id: string;
  caseNumber: string;
  patientName: string;
  patientEmail: string;
  caseTitle: string;
  status: string;
  urgency: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedCases {
  data: Case[];
  total: number;
  page: number;
  limit: number;
}

class CasesService {
  /**
   * Create a new case
   */
  async create(data: CreateCaseDto): Promise<Case> {
    const response = await apiClient.post<Case>('/cases', data);
    return response.data;
  }

  /**
   * Get all cases
   */
  async findAll(query: QueryCasesDto = {}): Promise<PaginatedCases> {
    const response = await apiClient.get<any>('/cases', { params: query });
    // Server wraps response in { success, data, timestamp } structure
    const result = response.data?.data || response.data;
    // Ensure we return proper structure with data array
    return {
      data: Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [],
      total: result?.total || result?.meta?.total || 0,
      page: result?.page || result?.meta?.page || 1,
      limit: result?.limit || result?.meta?.limit || 10,
      meta: result?.meta,
    } as PaginatedCases;
  }

  /**
   * Get case by ID
   */
  async findOne(id: string): Promise<Case> {
    const response = await apiClient.get<Case>(`/cases/${id}`);
    return response.data;
  }

  /**
   * Update case
   */
  async update(id: string, data: UpdateCaseDto): Promise<Case> {
    const response = await apiClient.patch<Case>(`/cases/${id}`, data);
    return response.data;
  }

  /**
   * Assign case to current doctor
   */
  async assign(id: string): Promise<Case> {
    const response = await apiClient.patch<Case>(`/cases/${id}/assign`);
    return response.data;
  }

  /**
   * Update case status
   */
  async updateStatus(id: string, status: string): Promise<Case> {
    const response = await apiClient.patch<Case>(`/cases/${id}/status`, { status });
    return response.data;
  }

  /**
   * Update consent status
   */
  async updateConsent(id: string, consentGiven: boolean): Promise<Case> {
    const response = await apiClient.patch<Case>(`/cases/${id}/consent`, { consentGiven });
    return response.data;
  }

  /**
   * Get case timeline
   */
  async getTimeline(id: string): Promise<any[]> {
    const response = await apiClient.get(`/cases/${id}/timeline`);
    return response.data;
  }

  /**
   * Get case statistics
   */
  async getStats(): Promise<any> {
    const response = await apiClient.get('/cases/stats');
    return response.data;
  }

  /**
   * Delete case
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/cases/${id}`);
  }
}

export const casesService = new CasesService();
