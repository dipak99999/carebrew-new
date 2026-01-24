import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Invoice } from './invoice.entity';
import { Treatment } from '../../treatments/entities/treatment.entity';
import { User } from '../../users/entities/user.entity';

export enum ClaimType {
  INPATIENT = 'inpatient',
  OUTPATIENT = 'outpatient',
  EMERGENCY = 'emergency',
  SURGICAL = 'surgical',
  DIAGNOSTIC = 'diagnostic',
  PHARMACY = 'pharmacy',
  OTHER = 'other',
}

export enum ClaimStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  PENDING_REVIEW = 'pending_review',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  PARTIALLY_APPROVED = 'partially_approved',
  REJECTED = 'rejected',
  PAID = 'paid',
  APPEALED = 'appealed',
  CLOSED = 'closed',
}

export enum SubmissionMethod {
  ONLINE = 'online',
  EMAIL = 'email',
  POSTAL = 'postal',
  FAX = 'fax',
  EDI = 'edi',
  API = 'api',
}

@Entity('insurance_claims')
@Index(['claimNumber'], { unique: true })
@Index(['patientId'])
@Index(['invoiceId'])
@Index(['treatmentId'])
@Index(['status'])
@Index(['submittedDate'])
export class InsuranceClaim extends BaseEntity {
  // Claim Identification
  @Column({ name: 'claim_number', type: 'varchar', length: 50, unique: true })
  claimNumber: string;

  // Associations
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId: string | null;

  @ManyToOne(() => Invoice, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @Column({ name: 'treatment_id', type: 'uuid', nullable: true })
  treatmentId: string | null;

  @ManyToOne(() => Treatment, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'treatment_id' })
  treatment: Treatment;

  // Insurance Information
  @Column({ name: 'insurance_provider', type: 'varchar', length: 255 })
  insuranceProvider: string;

  @Column({ name: 'policy_number', type: 'varchar', length: 100 })
  policyNumber: string;

  @Column({ name: 'policy_holder_name', type: 'varchar', length: 255 })
  policyHolderName: string;

  @Column({ name: 'policy_holder_relation', type: 'varchar', length: 50, nullable: true })
  policyHolderRelation: string | null;

  @Column({ name: 'group_number', type: 'varchar', length: 100, nullable: true })
  groupNumber: string | null;

  // Claim Details
  @Column({ name: 'claim_type', type: 'enum', enum: ClaimType })
  claimType: ClaimType;

  @Column({ name: 'diagnosis_codes', type: 'json', nullable: true })
  diagnosisCodes: string[] | null; // ICD-10 codes

  @Column({ name: 'procedure_codes', type: 'json', nullable: true })
  procedureCodes: string[] | null; // CPT codes

  // Financial Information
  @Column({ name: 'claimed_amount', type: 'decimal', precision: 10, scale: 2 })
  claimedAmount: number;

  @Column({ name: 'approved_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  approvedAmount: number;

  @Column({ name: 'paid_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ name: 'rejected_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  rejectedAmount: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  // Status
  @Column({ type: 'enum', enum: ClaimStatus, default: ClaimStatus.DRAFT })
  status: ClaimStatus;

  // Submission
  @Column({ name: 'submitted_date', type: 'timestamp', nullable: true })
  submittedDate: Date | null;

  @Column({ name: 'submitted_by_id', type: 'uuid', nullable: true })
  submittedById: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'submitted_by_id' })
  submittedBy: User;

  @Column({ name: 'submission_method', type: 'enum', enum: SubmissionMethod, nullable: true })
  submissionMethod: SubmissionMethod | null;

  // Processing
  @Column({ name: 'reviewed_date', type: 'timestamp', nullable: true })
  reviewedDate: Date | null;

  @Column({ name: 'approved_date', type: 'timestamp', nullable: true })
  approvedDate: Date | null;

  @Column({ name: 'rejection_date', type: 'timestamp', nullable: true })
  rejectionDate: Date;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason: string;

  // Documents
  @Column({ name: 'supporting_documents', type: 'json', nullable: true })
  supportingDocuments: Array<{
    name: string;
    url: string;
    type: string;
    uploadedAt: string;
  }>;

  @Column({ name: 'insurance_correspondence', type: 'json', nullable: true })
  insuranceCorrespondence: Array<{
    date: string;
    subject: string;
    message: string;
    direction: 'inbound' | 'outbound';
    attachments?: string[];
  }>;

  // Tracking
  @Column({ name: 'insurance_reference_number', type: 'varchar', length: 100, nullable: true })
  insuranceReferenceNumber: string;

  @Column({ name: 'estimated_settlement_date', type: 'date', nullable: true })
  estimatedSettlementDate: Date;

  @Column({ name: 'actual_settlement_date', type: 'date', nullable: true })
  actualSettlementDate: Date;

  // Appeals
  @Column({ name: 'appeal_count', type: 'int', default: 0 })
  appealCount: number;

  @Column({ name: 'appeal_history', type: 'json', nullable: true })
  appealHistory: Array<{
    appealDate: string;
    appealReason: string;
    appealStatus: string;
    appealOutcome?: string;
    appealedBy: string;
  }>;

  // Notes
  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'internal_notes', type: 'text', nullable: true })
  internalNotes: string;
}
