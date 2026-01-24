import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum CredentialEntityType {
  HOSPITAL = 'hospital',
  DOCTOR = 'doctor',
}

export enum CredentialType {
  MEDICAL_LICENSE = 'medical_license',
  BOARD_CERTIFICATION = 'board_certification',
  HOSPITAL_ACCREDITATION = 'hospital_accreditation',
  INSURANCE_EMPANELMENT = 'insurance_empanelment',
  QUALITY_CERTIFICATION = 'quality_certification',
  SAFETY_CERTIFICATION = 'safety_certification',
  SPECIALTY_CERTIFICATION = 'specialty_certification',
  OTHER = 'other',
}

export enum CredentialVerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
  NEEDS_RENEWAL = 'needs_renewal',
}

export enum CredentialStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
  SUSPENDED = 'suspended',
}

@Entity('credentials')
@Index(['entityType', 'entityId'])
@Index(['credentialType'])
@Index(['verificationStatus'])
@Index(['status'])
@Index(['expiryDate'])
export class Credential extends BaseEntity {
  // Entity Association (Polymorphic)
  @Column({ name: 'entity_type', type: 'enum', enum: CredentialEntityType })
  entityType: CredentialEntityType;

  @Column({ name: 'entity_id', type: 'uuid' })
  entityId: string;

  // Credential Information
  @Column({ name: 'credential_type', type: 'enum', enum: CredentialType })
  credentialType: CredentialType;

  @Column({ name: 'credential_name', type: 'varchar', length: 255 })
  credentialName: string;

  @Column({ name: 'issuing_authority', type: 'varchar', length: 255 })
  issuingAuthority: string;

  @Column({ name: 'credential_number', type: 'varchar', length: 100, nullable: true })
  credentialNumber: string;

  // Validity
  @Column({ name: 'issue_date', type: 'date' })
  issueDate: Date;

  @Column({ name: 'expiry_date', type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ name: 'is_lifetime', type: 'boolean', default: false })
  isLifetime: boolean;

  // Verification
  @Column({ name: 'verification_status', type: 'enum', enum: CredentialVerificationStatus, default: CredentialVerificationStatus.PENDING })
  verificationStatus: CredentialVerificationStatus;

  @Column({ name: 'verified_by_id', type: 'uuid', nullable: true })
  verifiedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'verified_by_id' })
  verifiedBy: User;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ name: 'verification_notes', type: 'text', nullable: true })
  verificationNotes: string | null;

  // Documents
  @Column({ name: 'document_url', type: 'text', nullable: true })
  documentUrl: string;

  @Column({ name: 'document_id', type: 'uuid', nullable: true })
  documentId: string;

  // Blockchain Verification
  @Column({ name: 'blockchain_hash', type: 'varchar', length: 255, nullable: true })
  blockchainHash: string;

  @Column({ name: 'is_blockchain_verified', type: 'boolean', default: false })
  isBlockchainVerified: boolean;

  // Alerts
  @Column({ name: 'expiry_alert_sent', type: 'boolean', default: false })
  expiryAlertSent: boolean;

  @Column({ name: 'days_before_expiry_alert', type: 'int', default: 30 })
  daysBeforeExpiryAlert: number;

  // Status
  @Column({ type: 'enum', enum: CredentialStatus, default: CredentialStatus.ACTIVE })
  status: CredentialStatus;
}
