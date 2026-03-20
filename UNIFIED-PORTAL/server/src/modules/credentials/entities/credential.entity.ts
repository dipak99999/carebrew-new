import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';

export enum CredentialType {
  MEDICAL_LICENSE = 'medical_license',
  BOARD_CERTIFICATION = 'board_certification',
  DEGREE = 'degree',
  FELLOWSHIP = 'fellowship',
  RESIDENCY = 'residency',
  SPECIALIZATION = 'specialization',
  MEMBERSHIP = 'membership',
  AWARD = 'award',
  PUBLICATION = 'publication',
  TRAINING = 'training',
  CONTINUING_EDUCATION = 'continuing_education',
  OTHER = 'other',
}

export enum CredentialStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
  SUSPENDED = 'suspended',
  REVOKED = 'revoked',
}

export enum VerificationMethod {
  MANUAL = 'manual',
  BLOCKCHAIN = 'blockchain',
  API = 'api',
  THIRD_PARTY = 'third_party',
  DOCUMENT_UPLOAD = 'document_upload',
}

export interface IssuingAuthority {
  name: string;
  country: string;
  registrationNumber?: string;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  address?: string;
}

export interface EducationDetails {
  institutionName: string;
  country: string;
  city?: string;
  degreeName: string;
  fieldOfStudy: string;
  startDate?: Date;
  completionDate: Date;
  grade?: string;
  honors?: string;
}

export interface BlockchainInfo {
  hash: string;
  transactionId: string;
  blockNumber?: number;
  network: string;
  contractAddress?: string;
  timestamp: Date;
  verificationUrl?: string;
}

@Entity('credentials')
@Index(['doctorId', 'credentialType'])
@Index(['status'])
@Index(['expiryDate'])
@Index(['doctorId', 'status'])
export class Credential extends BaseEntity {
  // Doctor Association
  @ManyToOne(() => Doctor, (doctor) => doctor.credentials, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column()
  doctorId: string;

  // Credential Classification
  @Column({
    type: 'enum',
    enum: CredentialType,
  })
  credentialType: CredentialType;

  @Column({
    type: 'enum',
    enum: CredentialStatus,
    default: CredentialStatus.PENDING,
  })
  status: CredentialStatus;

  // Basic Information
  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ unique: true, length: 255, nullable: true })
  credentialNumber: string;

  @Column({ length: 255, nullable: true })
  licenseNumber: string;

  @Column({ length: 255, nullable: true })
  registrationNumber: string;

  // Issuing Authority
  @Column({ length: 255 })
  issuingOrganization: string;

  @Column({ length: 100 })
  issuingCountry: string;

  @Column({ length: 100, nullable: true })
  issuingState: string;

  @Column({ type: 'json', nullable: true })
  issuingAuthority: IssuingAuthority;

  // Dates
  @Column({ type: 'date' })
  issueDate: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ default: false })
  hasExpiry: boolean;

  @Column({ default: false })
  isExpired: boolean;

  @Column({ default: false })
  requiresRenewal: boolean;

  @Column({ type: 'date', nullable: true })
  renewalDate: Date;

  @Column({ type: 'int', nullable: true })
  validityYears: number;

  // Education Details (for degrees)
  @Column({ type: 'json', nullable: true })
  educationDetails: EducationDetails;

  @Column({ length: 255, nullable: true })
  institutionName: string;

  @Column({ length: 255, nullable: true })
  degreeName: string;

  @Column({ length: 255, nullable: true })
  fieldOfStudy: string;

  @Column({ type: 'date', nullable: true })
  completionDate: Date;

  // Specialization Details
  @Column({ length: 255, nullable: true })
  specialization: string;

  @Column({ type: 'json', nullable: true })
  subSpecializations: string[];

  @Column({ length: 255, nullable: true })
  boardName: string;

  @Column({ default: false })
  isBoardCertified: boolean;

  // Document Information
  @Column({ type: 'text', nullable: true })
  documentUrl: string;

  @Column({ length: 255, nullable: true })
  documentFileName: string;

  @Column({ length: 100, nullable: true })
  documentType: string; // pdf, jpg, png

  @Column({ type: 'int', nullable: true })
  documentSize: number;

  @Column({ type: 'text', nullable: true })
  thumbnailUrl: string;

  @Column({ type: 'json', nullable: true })
  additionalDocuments: any[];

  // Verification
  @Column({
    type: 'enum',
    enum: VerificationMethod,
    default: VerificationMethod.MANUAL,
  })
  verificationMethod: VerificationMethod;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ length: 255, nullable: true })
  verifiedBy: string;

  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  @Column({ type: 'json', nullable: true })
  verificationDetails: any;

  @Column({ length: 255, nullable: true })
  verificationReferenceNumber: string;

  @Column({ type: 'text', nullable: true })
  verificationDocumentUrl: string;

  // Blockchain Verification
  @Column({ default: false })
  blockchainVerified: boolean;

  @Column({ type: 'text', nullable: true })
  blockchainHash: string;

  @Column({ type: 'text', nullable: true })
  blockchainTransactionId: string;

  @Column({ type: 'timestamp', nullable: true })
  blockchainVerifiedAt: Date;

  @Column({ type: 'json', nullable: true })
  blockchainInfo: BlockchainInfo;

  @Column({ type: 'text', nullable: true })
  blockchainVerificationUrl: string;

  // Rejection
  @Column({ type: 'timestamp', nullable: true })
  rejectedAt: Date;

  @Column({ length: 255, nullable: true })
  rejectedBy: string;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ type: 'json', nullable: true })
  rejectionDetails: any;

  @Column({ default: false })
  canResubmit: boolean;

  @Column({ type: 'timestamp', nullable: true })
  resubmittedAt: Date;

  @Column({ type: 'int', default: 0 })
  resubmissionCount: number;

  // Suspension/Revocation
  @Column({ type: 'timestamp', nullable: true })
  suspendedAt: Date;

  @Column({ length: 255, nullable: true })
  suspendedBy: string;

  @Column({ type: 'text', nullable: true })
  suspensionReason: string;

  @Column({ type: 'timestamp', nullable: true })
  revokedAt: Date;

  @Column({ length: 255, nullable: true })
  revokedBy: string;

  @Column({ type: 'text', nullable: true })
  revocationReason: string;

  // Display and Visibility
  @Column({ default: true })
  isPubliclyVisible: boolean;

  @Column({ default: true })
  showOnProfile: boolean;

  @Column({ type: 'int', default: 0 })
  displayOrder: number;

  @Column({ default: false })
  isFeatured: boolean;

  // Additional Information
  @Column({ type: 'text', nullable: true })
  achievements: string;

  @Column({ type: 'json', nullable: true })
  skills: string[];

  @Column({ type: 'json', nullable: true })
  competencies: string[];

  @Column({ type: 'text', nullable: true })
  notableWorks: string;

  @Column({ type: 'json', nullable: true })
  publications: any[];

  // Continuing Education (for CE credits)
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  ceCredits: number;

  @Column({ type: 'int', nullable: true })
  contactHours: number;

  @Column({ length: 255, nullable: true })
  accreditationBody: string;

  // Membership Details
  @Column({ length: 255, nullable: true })
  membershipId: string;

  @Column({ length: 100, nullable: true })
  membershipLevel: string; // fellow, member, associate

  @Column({ default: false })
  isLifetimeMembership: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  annualFee: number;

  // Alerts and Reminders
  @Column({ default: false })
  expiryReminderSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  expiryReminderSentAt: Date;

  @Column({ type: 'int', default: 30 })
  expiryReminderDays: number;

  @Column({ default: false })
  renewalReminderSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  renewalReminderSentAt: Date;

  // Quality Scores
  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  credibilityScore: number;

  @Column({ type: 'int', default: 0 })
  verificationAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lastVerificationAttempt: Date;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  @Column({ length: 100, nullable: true })
  source: string; // doctor_upload, admin_add, api_import

  // Computed fields
  get isActive(): boolean {
    return this.status === CredentialStatus.VERIFIED && !this.isExpired;
  }

  get daysUntilExpiry(): number {
    if (!this.expiryDate) return null;
    const today = new Date();
    const expiry = new Date(this.expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isExpiringSoon(): boolean {
    if (!this.daysUntilExpiry) return false;
    return this.daysUntilExpiry <= 30 && this.daysUntilExpiry > 0;
  }

  get needsRenewal(): boolean {
    return this.requiresRenewal && (this.isExpiringSoon || this.isExpired);
  }

  get yearsOld(): number {
    const today = new Date();
    const issued = new Date(this.issueDate);
    return today.getFullYear() - issued.getFullYear();
  }
}
