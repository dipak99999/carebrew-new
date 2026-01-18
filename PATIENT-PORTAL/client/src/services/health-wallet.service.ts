import { apiClient } from '@/lib/api-client';

export interface MedicalRecord {
  id: string;
  name: string;
  description?: string;
  category: string;
  provider: string;
  recordDate: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  blockchainHash?: string;
  verificationStatus: string;
  verifiedAt?: string;
  tags?: string[];
  availableForInsurance: boolean;
  isAiClassified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UploadRecordDto {
  name: string;
  description?: string;
  category: string;
  provider: string;
  recordDate: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  tags?: string[];
  availableForInsurance?: boolean;
}

export interface ShareRecordDto {
  recordId: string;
  grantedToId: string;
  grantedToName: string;
  recipientType: string;
  expiresAt: string;
  accessType?: string;
  purpose?: string;
  notes?: string;
}

export interface ConsentLog {
  id: string;
  action: string;
  recordName?: string;
  accessorName?: string;
  accessorType?: string;
  createdAt: string;
}

class HealthWalletService {
  async getRecords(): Promise<MedicalRecord[]> {
    return apiClient.get('/health-wallet/records');
  }

  async getRecord(id: string): Promise<MedicalRecord> {
    return apiClient.get(`/health-wallet/records/${id}`);
  }

  async uploadRecord(data: UploadRecordDto): Promise<MedicalRecord> {
    return apiClient.post('/health-wallet/records/upload', data);
  }

  async deleteRecord(id: string): Promise<void> {
    return apiClient.delete(`/health-wallet/records/${id}`);
  }

  async shareRecord(data: ShareRecordDto): Promise<any> {
    return apiClient.post(`/health-wallet/records/${data.recordId}/share`, data);
  }

  async getConsentLog(): Promise<ConsentLog[]> {
    return apiClient.get('/health-wallet/consent-log');
  }
}

export const healthWalletService = new HealthWalletService();
