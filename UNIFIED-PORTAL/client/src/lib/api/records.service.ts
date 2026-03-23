import apiClient from './client';

export interface UploadRecordDto {
  patientCaseId: string;
  title: string;
  type: 'lab' | 'imaging' | 'prescription' | 'report' | 'other';
  description?: string;
  file: File;
}

export interface UpdateRecordDto {
  title?: string;
  description?: string;
  reviewed?: boolean;
}

export interface PatientRecord {
  id: string;
  patientCaseId: string;
  patientName: string;
  patientId: string;
  title: string;
  type: 'lab' | 'imaging' | 'prescription' | 'report' | 'other';
  description?: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  verified: boolean;
  reviewed: boolean;
  blockchainHash?: string;
  consentExpiry?: string;
  uploadedAt: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedRecords {
  data: PatientRecord[];
  total: number;
  page: number;
  limit: number;
}

export interface RecordStats {
  total: number;
  pendingReview: number;
  reviewed: number;
  verified: number;
  byType: {
    lab: number;
    imaging: number;
    prescription: number;
    report: number;
    other: number;
  };
}

class RecordsService {
  async upload(data: FormData): Promise<PatientRecord> {
    const response = await apiClient.post<PatientRecord>('/records/documents/upload', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async findAll(query: any = {}): Promise<PaginatedRecords> {
    const response = await apiClient.get<PaginatedRecords>('/records/documents', { params: query });
    return response.data;
  }

  async findOne(id: string): Promise<PatientRecord> {
    const response = await apiClient.get<PatientRecord>(`/records/documents/${id}`);
    return response.data;
  }

  async findByCase(caseId: string): Promise<PatientRecord[]> {
    const response = await apiClient.get<PatientRecord[]>(`/records/case/${caseId}`);
    return response.data;
  }

  async update(id: string, data: UpdateRecordDto): Promise<PatientRecord> {
    const response = await apiClient.patch<PatientRecord>(`/records/documents/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/records/documents/${id}`);
  }

  async markAsReviewed(id: string): Promise<PatientRecord> {
    const response = await apiClient.patch<PatientRecord>(`/records/documents/${id}/review`);
    return response.data;
  }

  async verify(id: string): Promise<PatientRecord> {
    const response = await apiClient.patch<PatientRecord>(`/records/documents/${id}/verify`);
    return response.data;
  }

  async download(id: string): Promise<Blob> {
    const response = await apiClient.get(`/records/documents/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async requestAdditionalRecords(caseId: string, request: { types: string[]; notes?: string }): Promise<void> {
    await apiClient.post(`/records/case/${caseId}/request`, request);
  }

  async getStats(): Promise<RecordStats> {
    const response = await apiClient.get<RecordStats>('/records/documents/statistics');
    return response.data;
  }

  async anchorToBlockchain(id: string): Promise<PatientRecord> {
    const response = await apiClient.post<PatientRecord>(`/records/documents/${id}/anchor`);
    return response.data;
  }
}

export const recordsService = new RecordsService();
