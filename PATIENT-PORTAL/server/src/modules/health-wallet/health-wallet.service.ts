import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord, VerificationStatus } from './entities/medical-record.entity';
import { RecordShare } from './entities/record-share.entity';
import { ConsentLog } from './entities/consent-log.entity';
import { BlockchainService } from '../blockchain/blockchain.service';
import * as crypto from 'crypto';
import { ethers } from 'ethers';

@Injectable()
export class HealthWalletService {
  private readonly logger = new Logger(HealthWalletService.name);

  constructor(
    @InjectRepository(MedicalRecord)
    private readonly recordRepository: Repository<MedicalRecord>,
    @InjectRepository(RecordShare)
    private readonly shareRepository: Repository<RecordShare>,
    @InjectRepository(ConsentLog)
    private readonly consentLogRepository: Repository<ConsentLog>,
    private readonly blockchainService: BlockchainService,
  ) {}

  /**
   * Generate a deterministic Ethereum address from user ID
   * TODO: Replace with proper wallet management where each user has their own wallet
   * For MVP, we generate deterministic addresses for demo purposes
   */
  private generateEthereumAddress(userId: string): string {
    // Create a deterministic private key from user ID (for demo only)
    const hash = crypto.createHash('sha256').update(userId).digest('hex');
    const wallet = new ethers.Wallet(`0x${hash}`);
    return wallet.address;
  }

  /**
   * Generate hash of file content for blockchain anchoring
   */
  private generateFileHash(fileUrl: string, recordData: any): string {
    const content = JSON.stringify({
      fileUrl,
      name: recordData.name,
      category: recordData.category,
      recordDate: recordData.recordDate,
      provider: recordData.provider,
    });
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  async findAllRecords(patientId: string): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { patientId },
      order: { recordDate: 'DESC' },
    });
  }

  async findOneRecord(id: string, patientId: string): Promise<MedicalRecord> {
    const record = await this.recordRepository.findOne({
      where: { id, patientId },
    });
    if (!record) {
      throw new NotFoundException('Record not found');
    }
    return record;
  }

  async uploadRecord(patientId: string, data: any): Promise<MedicalRecord> {
    // Create record in database first
    const record = this.recordRepository.create({
      ...data,
      patientId,
      verificationStatus: VerificationStatus.PENDING,
    });

    const savedRecord = await this.recordRepository.save(record) as unknown as MedicalRecord;

    // Anchor to blockchain asynchronously (don't block user flow)
    this.anchorRecordToBlockchain(savedRecord).catch((error) => {
      this.logger.error(
        `Failed to anchor record ${savedRecord.id} to blockchain:`,
        error.message,
      );
    });

    return savedRecord;
  }

  /**
   * Anchor medical record to blockchain
   * This runs asynchronously after database save to not block the user
   */
  private async anchorRecordToBlockchain(record: MedicalRecord): Promise<void> {
    try {
      this.logger.log(`🔗 Anchoring record ${record.id} to blockchain...`);

      // Generate file hash
      const fileHash = this.generateFileHash(record.fileUrl, record);

      // Generate patient Ethereum address
      const patientAddress = this.generateEthereumAddress(record.patientId);

      // Anchor to blockchain
      const txHash = await this.blockchainService.anchorMedicalRecord(
        record.id,
        fileHash,
        patientAddress,
        record.category,
      );

      // Update record with blockchain data
      await this.recordRepository.update(record.id, {
        blockchainHash: fileHash,
        blockchainTransactionId: txHash,
        verificationStatus: VerificationStatus.VERIFIED,
        verifiedAt: new Date(),
      });

      this.logger.log(`✅ Record ${record.id} anchored successfully. TX: ${txHash}`);
    } catch (error) {
      this.logger.error(`❌ Failed to anchor record ${record.id}:`, error.message);

      // Update status to failed
      await this.recordRepository.update(record.id, {
        verificationStatus: VerificationStatus.FAILED,
      });

      throw error;
    }
  }

  async deleteRecord(id: string, patientId: string): Promise<void> {
    const result = await this.recordRepository.delete({ id, patientId });
    if (result.affected === 0) {
      throw new NotFoundException('Record not found');
    }
  }

  async shareRecord(data: any): Promise<RecordShare> {
    // Create share in database first
    const share = this.shareRepository.create(data);
    const savedShare = await this.shareRepository.save(share) as unknown as RecordShare;

    // Grant consent on blockchain asynchronously
    this.grantConsentOnBlockchain(savedShare).catch((error) => {
      this.logger.error(
        `Failed to grant consent ${savedShare.id} on blockchain:`,
        error.message,
      );
    });

    return savedShare;
  }

  /**
   * Grant consent on blockchain for record sharing
   */
  private async grantConsentOnBlockchain(share: RecordShare): Promise<void> {
    try {
      this.logger.log(`🔗 Granting consent ${share.id} on blockchain...`);

      // Generate consent hash
      const consentData = JSON.stringify({
        recordId: share.recordId,
        grantedById: share.grantedById,
        grantedToId: share.grantedToId,
        purpose: share.purpose,
        expiresAt: share.expiresAt,
      });
      const consentHash = crypto.createHash('sha256').update(consentData).digest('hex');

      // Generate Ethereum addresses
      const patientAddress = this.generateEthereumAddress(share.grantedById);
      const providerAddress = this.generateEthereumAddress(share.grantedToId);

      // Convert expiration to Unix timestamp
      const expiresAt = Math.floor(new Date(share.expiresAt).getTime() / 1000);

      // Grant consent on blockchain
      const txHash = await this.blockchainService.grantConsent(
        share.id,
        patientAddress,
        providerAddress,
        share.recordId,
        expiresAt,
        share.purpose || 'Medical record access',
        consentHash,
      );

      // Update share with blockchain data
      await this.shareRepository.update(share.id, {
        consentBlockchainHash: consentHash,
        consentTransactionId: txHash,
      });

      this.logger.log(`✅ Consent ${share.id} granted on blockchain. TX: ${txHash}`);
    } catch (error) {
      this.logger.error(`❌ Failed to grant consent ${share.id}:`, error.message);
      throw error;
    }
  }

  /**
   * Revoke a record share and update blockchain
   */
  async revokeShare(shareId: string, userId: string, reason: string): Promise<void> {
    const share = await this.shareRepository.findOne({ where: { id: shareId } });

    if (!share) {
      throw new NotFoundException('Share not found');
    }

    // Verify the user is the one who granted the share
    if (share.grantedById !== userId) {
      throw new Error('Unauthorized: You can only revoke shares you granted');
    }

    // Update share status in database
    await this.shareRepository.update(shareId, {
      status: 'revoked' as any,
      revokedAt: new Date(),
    });

    // Revoke consent on blockchain asynchronously
    this.revokeConsentOnBlockchain(shareId, reason).catch((error) => {
      this.logger.error(
        `Failed to revoke consent ${shareId} on blockchain:`,
        error.message,
      );
    });
  }

  /**
   * Revoke consent on blockchain
   */
  private async revokeConsentOnBlockchain(shareId: string, reason: string): Promise<void> {
    try {
      this.logger.log(`🔗 Revoking consent ${shareId} on blockchain...`);

      const txHash = await this.blockchainService.revokeConsent(shareId, reason);

      this.logger.log(`✅ Consent ${shareId} revoked on blockchain. TX: ${txHash}`);
    } catch (error) {
      this.logger.error(`❌ Failed to revoke consent ${shareId}:`, error.message);
      throw error;
    }
  }

  /**
   * Verify a medical record against blockchain
   */
  async verifyRecord(recordId: string, patientId: string): Promise<boolean> {
    const record = await this.findOneRecord(recordId, patientId);

    if (!record.blockchainHash) {
      this.logger.warn(`Record ${recordId} has not been anchored to blockchain yet`);
      return false;
    }

    try {
      const isValid = await this.blockchainService.verifyMedicalRecord(
        recordId,
        record.blockchainHash,
      );

      this.logger.log(
        `🔍 Record ${recordId} verification: ${isValid ? 'VALID ✅' : 'INVALID ❌'}`,
      );

      return isValid;
    } catch (error) {
      this.logger.error(`Failed to verify record ${recordId}:`, error.message);
      return false;
    }
  }

  async getConsentLogs(userId: string): Promise<ConsentLog[]> {
    return this.consentLogRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}
