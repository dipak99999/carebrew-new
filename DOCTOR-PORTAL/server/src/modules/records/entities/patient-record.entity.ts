import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PatientCase } from '../../cases/entities/patient-case.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';

export enum RecordType {
  LAB_REPORT = 'lab_report',
  IMAGING = 'imaging',
  PRESCRIPTION = 'prescription',
  MEDICAL_HISTORY = 'medical_history',
  INSURANCE_DOCUMENT = 'insurance_document',
  CONSENT_FORM = 'consent_form',
  DISCHARGE_SUMMARY = 'discharge_summary',
  REFERRAL_LETTER = 'referral_letter',
  OTHER = 'other',
}

export enum RecordStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  ARCHIVED = 'archived',
}

export enum VerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  FAILED = 'failed',
  NOT_REQUIRED = 'not_required',
}

export interface FileMetadata {
  originalName: string;
  mimeType: string;
  size: number;
  extension: string;
  dimensions?: {
    width: number;
    height: number;
  };
  duration?: number;
  checksum?: string;
}

export interface BlockchainInfo {
  hash: string;
  transactionId: string;
  blockNumber?: number;
  network?: string;
  timestamp: Date;
}

@Entity('patient_records')
@Index(['patientCaseId', 'recordType'])
@Index(['uploadedById'])
@Index(['status'])
@Index(['verificationStatus'])
@Index(['createdAt'])
export class PatientRecord extends BaseEntity {
  // Record Identification
  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: RecordType,
    default: RecordType.OTHER,
  })
  recordType: RecordType;

  // File Information
  @Column({ type: 'text' })
  fileUrl: string;

  @Column({ length: 255, nullable: true })
  fileName: string;

  @Column({ type: 'json', nullable: true })
  fileMetadata: FileMetadata;

  @Column({ length: 100, nullable: true })
  mimeType: string;

  @Column({ type: 'int', nullable: true })
  fileSize: number; // in bytes

  @Column({ type: 'text', nullable: true })
  thumbnailUrl: string;

  // Record Status and Verification
  @Column({
    type: 'enum',
    enum: RecordStatus,
    default: RecordStatus.PENDING,
  })
  status: RecordStatus;

  @Column({
    type: 'enum',
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
  })
  verificationStatus: VerificationStatus;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @ManyToOne(() => Doctor, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'verifiedById' })
  verifiedBy: Doctor;

  @Column({ nullable: true })
  verifiedById: string;

  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  @Column({ type: 'json', nullable: true })
  verificationDetails: any;

  // Patient Case Association
  @ManyToOne(() => PatientCase, (patientCase) => patientCase.records, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'patientCaseId' })
  patientCase: PatientCase;

  @Column()
  patientCaseId: string;

  // Upload Information
  @ManyToOne(() => Doctor, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploadedById' })
  uploadedBy: Doctor;

  @Column({ nullable: true })
  uploadedById: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  uploadedAt: Date;

  @Column({ length: 50, nullable: true })
  uploadSource: string; // doctor_portal, patient_portal, api, email

  // Medical Information
  @Column({ type: 'date', nullable: true })
  recordDate: Date;

  @Column({ length: 255, nullable: true })
  issuingFacility: string;

  @Column({ length: 255, nullable: true })
  issuingDoctor: string;

  @Column({ type: 'json', nullable: true })
  diagnosisCodes: string[]; // ICD codes

  @Column({ type: 'json', nullable: true })
  procedureCodes: string[]; // CPT codes

  @Column({ type: 'text', nullable: true })
  findings: string;

  @Column({ type: 'text', nullable: true })
  recommendations: string;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  // Blockchain Anchoring
  @Column({ default: false })
  blockchainAnchored: boolean;

  @Column({ type: 'text', nullable: true })
  blockchainHash: string;

  @Column({ type: 'text', nullable: true })
  blockchainTransactionId: string;

  @Column({ type: 'timestamp', nullable: true })
  blockchainAnchoredAt: Date;

  @Column({ type: 'json', nullable: true })
  blockchainInfo: BlockchainInfo;

  // Sharing and Access
  @Column({ default: true })
  isSharedWithPatient: boolean;

  @Column({ type: 'timestamp', nullable: true })
  sharedWithPatientAt: Date;

  @Column({ default: false })
  isConfidential: boolean;

  @Column({ type: 'json', nullable: true })
  accessLog: any[];

  // Request Information (if requested from patient)
  @Column({ default: false })
  isRequested: boolean;

  @Column({ type: 'timestamp', nullable: true })
  requestedAt: Date;

  @Column({ length: 255, nullable: true })
  requestedBy: string;

  @Column({ type: 'text', nullable: true })
  requestNotes: string;

  @Column({ type: 'timestamp', nullable: true })
  requestFulfilledAt: Date;

  // Quality and Compliance
  @Column({ default: false })
  isOriginal: boolean;

  @Column({ default: false })
  isEncrypted: boolean;

  @Column({ length: 255, nullable: true })
  encryptionMethod: string;

  @Column({ type: 'text', nullable: true })
  checksum: string;

  @Column({ type: 'int', default: 0 })
  version: number;

  @Column({ type: 'text', nullable: true })
  previousVersionId: string;

  // Notes and Metadata
  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ type: 'timestamp', nullable: true })
  archivedAt: Date;

  @Column({ length: 255, nullable: true })
  archivedBy: string;

  // Computed fields
  get fileSizeInMB(): number {
    if (!this.fileSize) return 0;
    return Number((this.fileSize / (1024 * 1024)).toFixed(2));
  }

  get isVerified(): boolean {
    return this.verificationStatus === VerificationStatus.VERIFIED;
  }

  get canBeShared(): boolean {
    return this.isVerified && !this.isConfidential;
  }

  get daysOld(): number {
    const today = new Date();
    const created = new Date(this.createdAt);
    const diffTime = Math.abs(today.getTime() - created.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
