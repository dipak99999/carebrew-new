import { Entity, Column, ManyToOne, JoinColumn, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { RecordShare } from './record-share.entity';

export enum RecordCategory {
  LAB = 'lab',
  IMAGING = 'imaging',
  PRESCRIPTION = 'prescription',
  DISCHARGE = 'discharge',
  VACCINATION = 'vaccination',
  MEDICAL_HISTORY = 'medical_history',
  INSURANCE = 'insurance',
  OTHER = 'other',
}

export enum VerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  FAILED = 'failed',
}

@Entity('medical_records')
@Index(['patientId', 'category'])
@Index(['blockchainHash'], { unique: true, where: 'blockchain_hash IS NOT NULL' })
export class MedicalRecord extends BaseEntity {
  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: RecordCategory,
    default: RecordCategory.OTHER,
  })
  category: RecordCategory;

  @Column({ length: 255 })
  provider: string;

  @Column({ type: 'date' })
  recordDate: Date;

  @Column({ type: 'text' })
  fileUrl: string;

  @Column({ length: 20 })
  fileType: string; // PDF, DICOM, JPEG, PNG

  @Column({ type: 'bigint' })
  fileSize: number; // in bytes

  @Column({ type: 'text', nullable: true })
  fileMimeType: string;

  @Column({ type: 'text', nullable: true })
  thumbnailUrl: string;

  // Blockchain
  @Column({ type: 'text', nullable: true, unique: true })
  blockchainHash: string;

  @Column({ type: 'text', nullable: true })
  blockchainTransactionId: string;

  @Column({
    type: 'enum',
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
  })
  verificationStatus: VerificationStatus;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt: Date;

  // Metadata
  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'json', nullable: true })
  metadata: any; // FHIR data, DICOM metadata, etc.

  @Column({ default: false })
  availableForInsurance: boolean;

  @Column({ default: false })
  isAiClassified: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  aiConfidenceScore: number;

  // FHIR
  @Column({ type: 'text', nullable: true })
  fhirResourceId: string;

  @Column({ type: 'text', nullable: true })
  fhirResourceType: string;

  // Encryption
  @Column({ default: true })
  isEncrypted: boolean;

  @Column({ type: 'text', nullable: true })
  encryptionKeyId: string;

  // Relations
  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => User, (user) => user.medicalRecords, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: User;

  @OneToMany(() => RecordShare, (share) => share.record)
  shares: RecordShare[];
}
