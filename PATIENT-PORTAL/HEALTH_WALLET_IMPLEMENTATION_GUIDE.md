# Complete Health Wallet Implementation Guide with Blockchain Integration

## 🎯 Overview

This guide provides step-by-step instructions to complete a production-ready Health Wallet with full blockchain integration on the Patient Portal.

**Current Status:**
- ✅ Blockchain contracts deployed on Sepolia testnet
- ✅ Basic health wallet service implemented
- ✅ Blockchain service connected
- ⚠️ Missing: Complete API endpoints, file upload, frontend integration

**What We'll Build:**
1. Complete backend API with blockchain integration
2. File upload and storage system
3. Record verification system
4. Consent management with blockchain
5. Complete frontend with real-time blockchain tracking
6. Production-ready features (download, delete, share, verify)

---

## 📋 Prerequisites

```bash
# Ensure you have
1. Node.js 18+ installed
2. MySQL running
3. Blockchain contracts deployed (already done ✅)
4. Environment variables configured (check .env)
```

---

## Part 1: Complete Backend Implementation

### Step 1.1: Update Health Wallet Service

**File:** `PATIENT-PORTAL/server/src/modules/health-wallet/health-wallet.service.ts`

Add these missing methods:

```typescript
// Add after existing methods

/**
 * Find all records with filters
 */
async findAllRecords(
  patientId: string,
  filters?: { category?: string; verified?: string },
): Promise<MedicalRecord[]> {
  const query = this.recordRepository
    .createQueryBuilder('record')
    .where('record.patientId = :patientId', { patientId })
    .orderBy('record.recordDate', 'DESC');

  // Apply filters
  if (filters?.category && filters.category !== 'all') {
    query.andWhere('record.category = :category', { category: filters.category });
  }

  if (filters?.verified === 'true') {
    query.andWhere('record.verificationStatus = :status', {
      status: VerificationStatus.VERIFIED,
    });
  }

  return query.getMany();
}

/**
 * Upload record with file handling
 */
async uploadRecord(
  patientId: string,
  data: any,
  file: Express.Multer.File,
): Promise<MedicalRecord> {
  // Save file to storage
  const fileUrl = await this.saveFile(file);

  // Create record in database
  const record = this.recordRepository.create({
    name: data.name,
    description: data.description,
    category: data.category,
    provider: data.provider,
    recordDate: data.recordDate || new Date(),
    fileUrl,
    fileType: file.mimetype,
    fileSize: file.size,
    fileMimeType: file.mimetype,
    tags: data.tags ? JSON.parse(data.tags) : [],
    availableForInsurance: data.availableForInsurance === 'true',
    patientId,
    verificationStatus: VerificationStatus.PENDING,
  });

  const savedRecord = await this.recordRepository.save(record);

  // Anchor to blockchain if requested
  if (data.anchorOnBlockchain === 'true') {
    this.anchorRecordToBlockchain(savedRecord).catch((error) => {
      this.logger.error(
        `Failed to anchor record ${savedRecord.id} to blockchain:`,
        error.message,
      );
    });
  }

  return savedRecord;
}

/**
 * Save uploaded file to storage
 */
private async saveFile(file: Express.Multer.File): Promise<string> {
  const uploadDir = process.env.UPLOAD_PATH || './uploads';
  const fileName = `${Date.now()}-${file.originalname}`;
  const filePath = path.join(uploadDir, 'medical-records', fileName);

  // Ensure directory exists
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });

  // Save file
  await fs.promises.writeFile(filePath, file.buffer);

  return filePath;
}

/**
 * Get record download URL
 */
async getRecordDownloadUrl(
  recordId: string,
  patientId: string,
): Promise<{ url: string; filename: string }> {
  const record = await this.findOneRecord(recordId, patientId);

  return {
    url: `/uploads/medical-records/${path.basename(record.fileUrl)}`,
    filename: record.name,
  };
}

/**
 * Get blockchain verification status
 */
async getBlockchainStatus(recordId: string, patientId: string) {
  const record = await this.findOneRecord(recordId, patientId);

  if (!record.blockchainHash) {
    return {
      status: 'not_anchored',
      message: 'Record not yet anchored to blockchain',
      blockchainHash: null,
      transactionId: null,
      verifiedAt: null,
    };
  }

  // Verify on blockchain
  const isValid = await this.blockchainService.verifyMedicalRecord(
    recordId,
    record.blockchainHash,
  );

  return {
    status: isValid ? 'verified' : 'invalid',
    message: isValid
      ? 'Record verified on blockchain'
      : 'Blockchain verification failed',
    blockchainHash: record.blockchainHash,
    transactionId: record.blockchainTransactionId,
    verifiedAt: record.verifiedAt,
    explorerUrl: `https://sepolia.etherscan.io/tx/${record.blockchainTransactionId}`,
  };
}

/**
 * Get all shares for user
 */
async getShares(userId: string, status?: string): Promise<RecordShare[]> {
  const query = this.shareRepository
    .createQueryBuilder('share')
    .leftJoinAndSelect('share.record', 'record')
    .where('share.grantedById = :userId', { userId })
    .orderBy('share.grantedAt', 'DESC');

  if (status) {
    query.andWhere('share.status = :status', { status });
  }

  return query.getMany();
}

/**
 * Get single share details
 */
async getShare(shareId: string, userId: string): Promise<RecordShare> {
  const share = await this.shareRepository
    .createQueryBuilder('share')
    .leftJoinAndSelect('share.record', 'record')
    .where('share.id = :shareId', { shareId })
    .andWhere('share.grantedById = :userId', { userId })
    .getOne();

  if (!share) {
    throw new NotFoundException('Share not found');
  }

  return share;
}

/**
 * Get consent blockchain status
 */
async getConsentBlockchainStatus(shareId: string, userId: string) {
  const share = await this.getShare(shareId, userId);

  if (!share.consentBlockchainHash) {
    return {
      status: 'not_anchored',
      message: 'Consent not yet recorded on blockchain',
      blockchainHash: null,
      transactionId: null,
    };
  }

  return {
    status: 'verified',
    message: 'Consent recorded on blockchain',
    blockchainHash: share.consentBlockchainHash,
    transactionId: share.consentTransactionId,
    explorerUrl: `https://sepolia.etherscan.io/tx/${share.consentTransactionId}`,
    grantedAt: share.grantedAt,
    expiresAt: share.expiresAt,
    revokedAt: share.revokedAt,
  };
}

/**
 * Get consent logs with filters
 */
async getConsentLogs(
  userId: string,
  filters?: { action?: string; limit?: number },
): Promise<ConsentLog[]> {
  const query = this.consentLogRepository
    .createQueryBuilder('log')
    .where('log.userId = :userId', { userId })
    .orderBy('log.createdAt', 'DESC');

  if (filters?.action) {
    query.andWhere('log.action = :action', { action: filters.action });
  }

  if (filters?.limit) {
    query.limit(filters.limit);
  }

  return query.getMany();
}

/**
 * Log consent action
 */
async logConsentAction(data: any): Promise<ConsentLog> {
  const log = this.consentLogRepository.create(data);
  return this.consentLogRepository.save(log);
}

/**
 * Get health wallet statistics
 */
async getStatistics(userId: string) {
  const [
    totalRecords,
    verifiedRecords,
    activeShares,
    totalShares,
  ] = await Promise.all([
    this.recordRepository.count({ where: { patientId: userId } }),
    this.recordRepository.count({
      where: { patientId: userId, verificationStatus: VerificationStatus.VERIFIED },
    }),
    this.shareRepository.count({
      where: { grantedById: userId, status: ShareStatus.ACTIVE },
    }),
    this.shareRepository.count({ where: { grantedById: userId } }),
  ]);

  // Get records by category
  const recordsByCategory = await this.recordRepository
    .createQueryBuilder('record')
    .select('record.category', 'category')
    .addSelect('COUNT(*)', 'count')
    .where('record.patientId = :userId', { userId })
    .groupBy('record.category')
    .getRawMany();

  return {
    totalRecords,
    verifiedRecords,
    unverifiedRecords: totalRecords - verifiedRecords,
    activeShares,
    totalShares,
    recordsByCategory,
    verificationRate:
      totalRecords > 0
        ? Math.round((verifiedRecords / totalRecords) * 100)
        : 0,
  };
}

/**
 * Get blockchain network info
 */
async getBlockchainInfo() {
  return {
    network: process.env.BLOCKCHAIN_NETWORK || 'sepolia',
    explorerUrl: 'https://sepolia.etherscan.io',
    contracts: {
      medicalRecord: process.env.CONTRACT_ADDRESS_MEDICAL_RECORD,
      consent: process.env.CONTRACT_ADDRESS_CONSENT,
      treatment: process.env.CONTRACT_ADDRESS_TREATMENT,
      claim: process.env.CONTRACT_ADDRESS_CLAIM,
    },
    rpcUrl: process.env.SEPOLIA_RPC_URL,
  };
}
```

### Step 1.2: Update Health Wallet Module

**File:** `PATIENT-PORTAL/server/src/modules/health-wallet/health-wallet.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { HealthWalletController } from './health-wallet.controller';
import { HealthWalletService } from './health-wallet.service';
import { MedicalRecord } from './entities/medical-record.entity';
import { RecordShare } from './entities/record-share.entity';
import { ConsentLog } from './entities/consent-log.entity';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MedicalRecord, RecordShare, ConsentLog]),
    MulterModule.register({
      limits: {
        fileSize: 25 * 1024 * 1024, // 25MB
      },
      fileFilter: (req, file, cb) => {
        // Allow specific file types
        const allowedTypes = [
          'application/pdf',
          'image/jpeg',
          'image/png',
          'image/jpg',
          'application/dicom',
        ];

        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Invalid file type'), false);
        }
      },
    }),
    BlockchainModule,
  ],
  controllers: [HealthWalletController],
  providers: [HealthWalletService],
  exports: [HealthWalletService],
})
export class HealthWalletModule {}
```

---

## Part 2: Frontend Integration

### Step 2.1: Update API Client

**File:** `PATIENT-PORTAL/client/src/lib/api-client.ts`

Ensure your API client has:

```typescript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor - handle token refresh
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(
          `${API_URL}/api/v1/auth/refresh`,
          { refreshToken },
        );

        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
```

### Step 2.2: Update Health Wallet Service

**File:** `PATIENT-PORTAL/client/src/services/health-wallet.service.ts`

```typescript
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
```

---

## Part 3: Production Features

### Feature 1: Real-time Blockchain Status

Create `PATIENT-PORTAL/client/src/components/BlockchainStatus.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link as LinkIcon, CheckCircle, Clock, AlertCircle, ExternalLink } from 'lucide-react';
import { healthWalletService } from '@/services/health-wallet.service';
import { toast } from 'sonner';

interface BlockchainStatusProps {
  recordId: string;
  compact?: boolean;
}

export function BlockchainStatus({ recordId, compact = false }: BlockchainStatusProps) {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    loadStatus();
  }, [recordId]);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const data = await healthWalletService.getBlockchainStatus(recordId);
      setStatus(data);
    } catch (error) {
      console.error('Failed to load blockchain status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    try {
      setVerifying(true);
      const result = await healthWalletService.verifyRecord(recordId);
      toast.success(result.message);
      await loadStatus();
    } catch (error: any) {
      toast.error('Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse">Loading...</div>;
  }

  if (!status) {
    return null;
  }

  const getStatusBadge = () => {
    switch (status.status) {
      case 'verified':
        return (
          <Badge variant="verified" className="gap-1">
            <CheckCircle className="h-3 w-3" />
            Blockchain Verified
          </Badge>
        );
      case 'not_anchored':
        return (
          <Badge variant="warning" className="gap-1">
            <Clock className="h-3 w-3" />
            Pending Verification
          </Badge>
        );
      case 'invalid':
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Verification Failed
          </Badge>
        );
      default:
        return null;
    }
  };

  if (compact) {
    return getStatusBadge();
  }

  return (
    <div className="rounded-xl border border-border p-4 bg-muted/30">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <LinkIcon className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Blockchain Verification</h3>
        </div>
        {getStatusBadge()}
      </div>

      <div className="space-y-2 text-sm">
        <p className="text-muted-foreground">{status.message}</p>

        {status.blockchainHash && (
          <div>
            <span className="text-muted-foreground">Hash:</span>
            <code className="ml-2 text-xs bg-muted px-2 py-1 rounded">
              {status.blockchainHash.substring(0, 16)}...
            </code>
          </div>
        )}

        {status.transactionId && (
          <div>
            <span className="text-muted-foreground">Transaction:</span>
            <code className="ml-2 text-xs bg-muted px-2 py-1 rounded">
              {status.transactionId.substring(0, 16)}...
            </code>
          </div>
        )}

        {status.verifiedAt && (
          <div>
            <span className="text-muted-foreground">Verified:</span>
            <span className="ml-2">{new Date(status.verifiedAt).toLocaleString()}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4">
        {status.status === 'verified' && (
          <Button variant="outline" size="sm" onClick={handleVerify} disabled={verifying}>
            {verifying ? 'Verifying...' : 'Re-verify'}
          </Button>
        )}

        {status.explorerUrl && (
          <Button variant="outline" size="sm" asChild>
            <a href={status.explorerUrl} target="_blank" rel="noopener noreferrer">
              View on Explorer
              <ExternalLink className="h-3 w-3 ml-2" />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
```

---

## Part 4: Testing

### Test 1: Upload Record with Blockchain

```bash
# 1. Start backend
cd PATIENT-PORTAL/server
npm run start:dev

# 2. Start frontend
cd PATIENT-PORTAL/client
npm run dev

# 3. Login as patient
# 4. Go to Health Wallet → Upload Record
# 5. Upload a PDF file
# 6. Enable "Anchor on blockchain"
# 7. Submit

# Expected: Record uploaded, blockchain transaction initiated
# Check backend logs for: "✅ Record anchored successfully"
```

### Test 2: Verify Blockchain Status

```bash
# In Health Wallet page:
1. Click on any verified record
2. Should see "Blockchain Verified" badge
3. Click "View Details"
4. See blockchain hash and transaction ID
5. Click "View on Explorer"
6. Should open Etherscan with transaction details
```

### Test 3: Share Record with Consent

```bash
# In Health Wallet:
1. Click Share button on a record
2. Select doctor/hospital
3. Set expiration (e.g., 7 days)
4. Submit

# Expected: Share created, consent recorded on blockchain
# Check backend logs for: "✅ Consent granted on blockchain"
```

---

## Part 5: Production Deployment Checklist

```bash
### 1. Environment Variables
# Ensure production .env has:
BLOCKCHAIN_NETWORK=mainnet # or sepolia for testing
BLOCKCHAIN_PRIVATE_KEY=<SECURE_PRIVATE_KEY>
CONTRACT_ADDRESS_MEDICAL_RECORD=<DEPLOYED_ADDRESS>
CONTRACT_ADDRESS_CONSENT=<DEPLOYED_ADDRESS>

### 2. Security
# - Use real Ethereum wallet (not deterministic addresses)
# - Implement rate limiting on blockchain calls
# - Add gas price monitoring
# - Set up transaction retry logic

### 3. Monitoring
# - Set up blockchain event listeners
# - Monitor transaction failures
# - Track gas costs
# - Alert on verification failures

### 4. Backup
# - Backup database regularly
# - Store blockchain transaction IDs
# - Keep encrypted file backups
```

---

## 🎉 Completion Checklist

- [ ] Backend API endpoints implemented
- [ ] File upload working with storage
- [ ] Blockchain anchoring working
- [ ] Record verification working
- [ ] Consent management working
- [ ] Frontend integrated with all features
- [ ] Blockchain status display working
- [ ] Download functionality working
- [ ] Share functionality working
- [ ] Statistics dashboard working
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Toast notifications working
- [ ] Tests passing
- [ ] Production ready

---

## 📞 Support

If you encounter issues:
1. Check backend logs for blockchain errors
2. Verify Sepolia testnet is accessible
3. Check contract addresses are correct
4. Ensure wallet has test ETH for gas

**Etherscan Sepolia:** https://sepolia.etherscan.io
**Get Test ETH:** https://sepoliafaucet.com

---

This completes the production-ready Health Wallet implementation! 🚀
