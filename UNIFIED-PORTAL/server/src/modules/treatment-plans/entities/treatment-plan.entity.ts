import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';
import { PatientCase } from '../../cases/entities/patient-case.entity';

export enum TreatmentPlanStatus {
  DRAFT = 'draft',
  PENDING_REVIEW = 'pending_review',
  READY_TO_SEND = 'ready_to_send',
  SENT_TO_PATIENT = 'sent_to_patient',
  PATIENT_VIEWED = 'patient_viewed',
  UNDER_NEGOTIATION = 'under_negotiation',
  PATIENT_APPROVED = 'patient_approved',
  PATIENT_REJECTED = 'patient_rejected',
  APPROVED = 'approved',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

export enum TreatmentType {
  CONSULTATION = 'consultation',
  DIAGNOSTIC = 'diagnostic',
  MEDICATION = 'medication',
  THERAPY = 'therapy',
  SURGERY = 'surgery',
  HOSPITALIZATION = 'hospitalization',
  REHABILITATION = 'rehabilitation',
  FOLLOW_UP = 'follow_up',
  EMERGENCY = 'emergency',
  PREVENTIVE = 'preventive',
  OTHER = 'other',
}

export interface CostItem {
  id: string;
  name: string;
  description?: string;
  category: string; // consultation, procedure, medication, tests, hospitalization, misc
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isOptional: boolean;
  notes?: string;
}

export interface CostBreakdown {
  items: CostItem[];
  subtotal: number;
  tax: number;
  taxPercentage: number;
  discount: number;
  discountPercentage: number;
  total: number;
  currency: string;
}

export interface TreatmentPhase {
  id: string;
  name: string;
  description: string;
  duration: number; // in days
  order: number;
  estimatedCost: number;
  procedures: string[];
  notes?: string;
}

export interface NegotiationHistory {
  id: string;
  proposedBy: string; // doctor or patient
  proposedAt: Date;
  proposedAmount: number;
  reason?: string;
  response?: string;
  respondedAt?: Date;
  status: 'pending' | 'accepted' | 'rejected' | 'counter_offered';
}

@Entity('treatment_plans')
@Index(['doctorId', 'status'])
@Index(['patientCaseId'])
@Index(['status'])
@Index(['createdAt'])
export class TreatmentPlan extends BaseEntity {
  // Plan Identification
  @Column({ unique: true, length: 50 })
  planNumber: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: TreatmentType,
    default: TreatmentType.CONSULTATION,
  })
  treatmentType: TreatmentType;

  @Column({
    type: 'enum',
    enum: TreatmentPlanStatus,
    default: TreatmentPlanStatus.DRAFT,
  })
  status: TreatmentPlanStatus;

  // Case and Doctor Association
  @ManyToOne(() => PatientCase, (patientCase) => patientCase.treatmentPlans, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'patientCaseId' })
  patientCase: PatientCase;

  @Column()
  patientCaseId: string;

  @ManyToOne(() => Doctor, (doctor: any) => doctor.treatmentPlans, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  // Medical Details
  @Column({ type: 'text', nullable: true })
  diagnosis: string;

  @Column({ type: 'json', nullable: true })
  diagnosisCodes: string[]; // ICD codes

  @Column({ type: 'text', nullable: true })
  treatmentObjectives: string;

  @Column({ type: 'text', nullable: true })
  treatmentDetails: string;

  @Column({ type: 'json', nullable: true })
  procedures: string[];

  @Column({ type: 'json', nullable: true })
  medications: any[];

  @Column({ type: 'json', nullable: true })
  tests: string[];

  @Column({ type: 'json', nullable: true })
  phases: TreatmentPhase[];

  // Timeline
  @Column({ type: 'int', nullable: true })
  estimatedDuration: number; // in days

  @Column({ type: 'date', nullable: true })
  proposedStartDate: Date;

  @Column({ type: 'date', nullable: true })
  proposedEndDate: Date;

  @Column({ type: 'date', nullable: true })
  actualStartDate: Date;

  @Column({ type: 'date', nullable: true })
  actualEndDate: Date;

  // Cost Information
  @Column({ type: 'json' })
  costBreakdown: CostBreakdown;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalCost: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  depositAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  insuranceCoverage: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  patientResponsibility: number;

  // Plan Lifecycle
  @Column({ type: 'timestamp', nullable: true })
  draftedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  sentToPatientAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  patientViewedAt: Date;

  @Column({ type: 'int', default: 0 })
  patientViewCount: number;

  @Column({ type: 'timestamp', nullable: true })
  patientApprovedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  patientRejectedAt: Date;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date;

  @Column({ length: 255, nullable: true })
  approvedBy: string;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt: Date;

  @Column({ type: 'int', default: 30 })
  validityDays: number;

  // Negotiation
  @Column({ default: false })
  isNegotiable: boolean;

  @Column({ default: false })
  isUnderNegotiation: boolean;

  @Column({ type: 'json', nullable: true })
  negotiationHistory: NegotiationHistory[];

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  negotiatedAmount: number;

  @Column({ type: 'timestamp', nullable: true })
  negotiationFinalizedAt: Date;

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
  blockchainInfo: any;

  // Version Control
  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({ type: 'text', nullable: true })
  previousVersionId: string;

  @Column({ type: 'json', nullable: true })
  versionHistory: any[];

  @Column({ type: 'text', nullable: true })
  versionNotes: string;

  // Documents and Attachments
  @Column({ type: 'json', nullable: true })
  attachments: any[];

  @Column({ type: 'text', nullable: true })
  consentFormUrl: string;

  @Column({ type: 'text', nullable: true })
  signedConsentUrl: string;

  @Column({ type: 'timestamp', nullable: true })
  consentSignedAt: Date;

  // Provider Information
  @Column({ length: 255, nullable: true })
  hospitalName: string;

  @Column({ type: 'text', nullable: true })
  hospitalAddress: string;

  @Column({ length: 255, nullable: true })
  departmentName: string;

  @Column({ type: 'json', nullable: true })
  teamMembers: any[];

  // Risk and Precautions
  @Column({ type: 'json', nullable: true })
  risks: string[];

  @Column({ type: 'json', nullable: true })
  precautions: string[];

  @Column({ type: 'text', nullable: true })
  contraindications: string;

  @Column({ type: 'text', nullable: true })
  expectedOutcomes: string;

  @Column({ type: 'json', nullable: true })
  successCriteria: string[];

  // Follow-up and Monitoring
  @Column({ type: 'text', nullable: true })
  followUpInstructions: string;

  @Column({ type: 'json', nullable: true })
  monitoringSchedule: any[];

  @Column({ default: false })
  requiresFollowUp: boolean;

  @Column({ type: 'date', nullable: true })
  nextFollowUpDate: Date;

  // Quality and Compliance
  @Column({ default: false })
  isInsuranceApproved: boolean;

  @Column({ type: 'timestamp', nullable: true })
  insuranceApprovedAt: Date;

  @Column({ type: 'text', nullable: true })
  insuranceReferenceNumber: string;

  @Column({ default: false })
  requiresPreAuthorization: boolean;

  @Column({ default: false })
  preAuthorizationObtained: boolean;

  // Notes and Communication
  @Column({ type: 'text', nullable: true })
  doctorNotes: string;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  @Column({ type: 'text', nullable: true })
  patientInstructions: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  // Computed fields
  get isExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > new Date(this.expiresAt);
  }

  get isPending(): boolean {
    return [
      TreatmentPlanStatus.DRAFT,
      TreatmentPlanStatus.PENDING_REVIEW,
      TreatmentPlanStatus.READY_TO_SEND,
      TreatmentPlanStatus.SENT_TO_PATIENT,
    ].includes(this.status);
  }

  get isActive(): boolean {
    return [
      TreatmentPlanStatus.APPROVED,
      TreatmentPlanStatus.IN_PROGRESS,
    ].includes(this.status);
  }

  get daysUntilExpiry(): number {
    if (!this.expiresAt) return null;
    const today = new Date();
    const expiry = new Date(this.expiresAt);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
