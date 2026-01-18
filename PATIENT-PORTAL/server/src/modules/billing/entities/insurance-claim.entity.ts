import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum ClaimStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  PARTIALLY_APPROVED = 'partially_approved',
  REJECTED = 'rejected',
  APPEALED = 'appealed',
  PAID = 'paid',
}

@Entity('insurance_claims')
@Index(['patientId', 'status'])
@Index(['claimNumber'], { unique: true })
export class InsuranceClaim extends BaseEntity {
  @Column({ unique: true, length: 50 })
  claimNumber: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: User;

  @Column({ type: 'uuid', nullable: true })
  treatmentId: string;

  @Column({ length: 255 })
  insuranceCompany: string;

  @Column({ length: 100 })
  policyNumber: string;

  @Column({ length: 255 })
  procedureName: string;

  @Column({ type: 'text', nullable: true })
  procedureDescription: string;

  @Column({ type: 'date' })
  treatmentDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  claimedAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  approvedAmount: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  @Column({
    type: 'enum',
    enum: ClaimStatus,
    default: ClaimStatus.DRAFT,
  })
  status: ClaimStatus;

  @Column({ type: 'date', nullable: true })
  submittedDate: Date;

  @Column({ type: 'date', nullable: true })
  processedDate: Date;

  @Column({ type: 'json', nullable: true })
  supportingDocuments: any[]; // { recordId, name, url }

  @Column({ type: 'text', nullable: true })
  blockchainProof: string;

  @Column({ type: 'text', nullable: true })
  blockchainTransactionId: string;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ type: 'text', nullable: true })
  reviewerNotes: string;

  @Column({ type: 'text', nullable: true })
  patientNotes: string;

  @Column({ type: 'json', nullable: true })
  statusHistory: any[];

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
