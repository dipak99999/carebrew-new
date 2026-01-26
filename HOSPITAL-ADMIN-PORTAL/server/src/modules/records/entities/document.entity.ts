import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum DocumentType {
  MEDICAL_REPORT = 'medical_report',
  LAB_RESULT = 'lab_result',
  IMAGING = 'imaging',
  PRESCRIPTION = 'prescription',
  CONSENT_FORM = 'consent_form',
  INSURANCE_DOCUMENT = 'insurance_document',
  INVOICE = 'invoice',
  RECEIPT = 'receipt',
  DISCHARGE_SUMMARY = 'discharge_summary',
  REFERRAL_LETTER = 'referral_letter',
  IDENTITY_DOCUMENT = 'identity_document',
  OTHER = 'other',
}

export enum EncryptionStatus {
  NOT_ENCRYPTED = 'not_encrypted',
  ENCRYPTED = 'encrypted',
  PENDING_ENCRYPTION = 'pending_encryption',
}

export enum AccessLevel {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  RESTRICTED = 'restricted',
  CONFIDENTIAL = 'confidential',
  HIGHLY_CONFIDENTIAL = 'highly_confidential',
}

export enum DocumentStatus {
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}

export enum EntityType {
  PATIENT = 'patient',
  TREATMENT = 'treatment',
  INVOICE = 'invoice',
  CLAIM = 'claim',
  PROPOSAL = 'proposal',
  MEDICAL_HISTORY = 'medical_history',
  HOSPITAL = 'hospital',
  DOCTOR = 'doctor',
  OTHER = 'other',
}

@Entity('documents')
@Index(['entityType', 'entityId'])
@Index(['documentType'])
@Index(['status'])
@Index(['uploadedById'])
export class Document extends BaseEntity {
  // File Information
  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName: string;

  @Column({ name: 'original_name', type: 'varchar', length: 255 })
  originalName: string;

  @Column({ name: 'file_type', type: 'varchar', length: 100 })
  fileType: string; // MIME type

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize: number; // in bytes

  @Column({ name: 'file_path', type: 'text' })
  filePath: string;

  @Column({ name: 'file_url', type: 'text', nullable: true })
  fileUrl: string;

  // Document Classification
  @Column({ name: 'document_type', type: 'enum', enum: DocumentType })
  documentType: DocumentType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  // Entity Association (Polymorphic)
  @Column({ name: 'entity_type', type: 'enum', enum: EntityType })
  entityType: EntityType;

  @Column({ name: 'entity_id', type: 'uuid' })
  entityId: string;

  // Security
  @Column({ name: 'is_sensitive', type: 'boolean', default: false })
  isSensitive: boolean;

  @Column({ name: 'encryption_status', type: 'enum', enum: EncryptionStatus, default: EncryptionStatus.NOT_ENCRYPTED })
  encryptionStatus: EncryptionStatus;

  @Column({ name: 'access_level', type: 'enum', enum: AccessLevel, default: AccessLevel.INTERNAL })
  accessLevel: AccessLevel;

  // Metadata
  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'json', nullable: true })
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    pageCount?: number;
    extractedText?: string;
    [key: string]: any;
  };

  // Blockchain Verification
  @Column({ name: 'blockchain_hash', type: 'varchar', length: 255, nullable: true })
  @Exclude()
  blockchainHash: string;

  @Column({ name: 'is_verified', type: 'boolean', default: false })
  isVerified: boolean;

  // Upload Information
  @Column({ name: 'uploaded_by_id', type: 'uuid', nullable: true })
  uploadedById: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploaded_by_id' })
  uploadedBy: User;

  // Status
  @Column({ type: 'enum', enum: DocumentStatus, default: DocumentStatus.ACTIVE })
  status: DocumentStatus;
}
