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
  blockchainTransactionId?: string;
  verificationStatus: 'pending' | 'verified' | 'failed';
  verifiedAt?: string;
  tags?: string[];
  availableForInsurance: boolean;
  isAiClassified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BlockchainStatus {
  status: string;
  message: string;
  blockchainHash: string | null;
  transactionId: string | null;
  verifiedAt: string | null;
  explorerUrl?: string;
}

export interface ShareRecordDto {
  grantedToId: string;
  grantedToName: string;
  recipientType: string;
  expiresAt: string;
  accessType?: string;
  purpose?: string;
  notes?: string;
}

export interface RecordShare {
  id: string;
  recordId: string;
  grantedToName: string;
  recipientType: string;
  grantedAt: string;
  expiresAt: string;
  status: string;
  consentBlockchainHash?: string;
  consentTransactionId?: string;
}

export interface ConsentLog {
  id: string;
  action: string;
  recordName?: string;
  accessorName?: string;
  accessorType?: string;
  createdAt: string;
  blockchainHash?: string;
  transactionId?: string;
}

export interface Statistics {
  totalRecords: number;
  verifiedRecords: number;
  unverifiedRecords: number;
  activeShares: number;
  totalShares: number;
  recordsByCategory: Array<{ category: string; count: number }>;
  verificationRate: number;
}

class HealthWalletService {
  // Records
  async getRecords(filters?: {
    category?: string;
    verified?: string;
  }): Promise<MedicalRecord[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.verified) params.append('verified', filters.verified);

    return apiClient.get(`/health-wallet/records?${params.toString()}`);
  }

  async getRecord(id: string): Promise<MedicalRecord> {
    return apiClient.get(`/health-wallet/records/${id}`);
  }

  async uploadRecord(formData: FormData): Promise<MedicalRecord> {
    return apiClient.post('/health-wallet/records/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  async deleteRecord(id: string): Promise<void> {
    return apiClient.delete(`/health-wallet/records/${id}`);
  }

  async downloadRecord(id: string): Promise<{ url: string; filename: string }> {
    return apiClient.get(`/health-wallet/records/${id}/download`);
  }

  async verifyRecord(id: string): Promise<{ isValid: boolean; message: string }> {
    return apiClient.post(`/health-wallet/records/${id}/verify`);
  }

  async getBlockchainStatus(id: string): Promise<BlockchainStatus> {
    return apiClient.get(`/health-wallet/records/${id}/blockchain-status`);
  }

  // Sharing
  async shareRecord(recordId: string, data: ShareRecordDto): Promise<RecordShare> {
    return apiClient.post(`/health-wallet/records/${recordId}/share`, data);
  }

  async getShares(status?: string): Promise<RecordShare[]> {
    const params = status ? `?status=${status}` : '';
    return apiClient.get(`/health-wallet/shares${params}`);
  }

  async getShare(id: string): Promise<RecordShare> {
    return apiClient.get(`/health-wallet/shares/${id}`);
  }

  async revokeShare(id: string, reason: string): Promise<void> {
    return apiClient.patch(`/health-wallet/shares/${id}/revoke`, { reason });
  }

  async getConsentBlockchainStatus(id: string): Promise<BlockchainStatus> {
    return apiClient.get(`/health-wallet/shares/${id}/blockchain-status`);
  }

  // Consent Log
  async getConsentLog(filters?: {
    action?: string;
    limit?: number;
  }): Promise<ConsentLog[]> {
    const params = new URLSearchParams();
    if (filters?.action) params.append('action', filters.action);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    return apiClient.get(`/health-wallet/consent-log?${params.toString()}`);
  }

  // Statistics
  async getStatistics(): Promise<Statistics> {
    return apiClient.get('/health-wallet/statistics');
  }

  async getBlockchainInfo(): Promise<any> {
    return apiClient.get('/health-wallet/blockchain-info');
  }
}

export const healthWalletService = new HealthWalletService();
