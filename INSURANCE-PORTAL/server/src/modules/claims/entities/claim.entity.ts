import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Provider } from '../../providers/entities/provider.entity';
import { User } from '../../users/entities/user.entity';
import { ClaimDocument } from './claim-document.entity';

export enum ClaimType {
  MEDICAL = 'medical',
  SURGICAL = 'surgical',
  PHARMACY = 'pharmacy',
  DIAGNOSTIC = 'diagnostic',
  DENTAL = 'dental',
  EMERGENCY = 'emergency',
  OTHER = 'other',
}

export enum ClaimStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  VERIFIED = 'verified',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DISPUTED = 'disputed',
  PAID = 'paid',
}

export enum ClaimPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('claims')
@Index(['patientId'])
@Index(['policyNumber'])
@Index(['status'])
@Index(['claimType'])
@Index(['providerId'])
@Index(['assignedToId'])
@Index(['treatmentDate'])
@Index(['submittedAt'])
@Index(['patientName'], { fulltext: true })
export class Claim extends BaseEntity {
  @ApiProperty({
    example: 'CLM-2024-12345',
    maxLength: 50,
    description: 'Unique claim number',
  })
  @Column({ unique: true, length: 50 })
  claimNumber: string;

  // Patient Information
  @ApiProperty({ example: 'John Doe', maxLength: 200 })
  @Column({ length: 200 })
  patientName: string;

  @ApiProperty({ example: 'PAT-123456', maxLength: 50 })
  @Column({ length: 50 })
  patientId: string;

  @ApiProperty({ type: 'string', format: 'date', example: '1990-01-01' })
  @Column({ type: 'date' })
  patientDob: Date;

  @ApiPropertyOptional({ example: 'United States', maxLength: 100 })
  @Column({ length: 100, nullable: true })
  patientNationality?: string;

  @ApiProperty({ example: 'POL-987654', maxLength: 100 })
  @Column({ length: 100 })
  policyNumber: string;

  @ApiPropertyOptional({ example: 'Premium Health', maxLength: 100 })
  @Column({ length: 100, nullable: true })
  policyType?: string;

  @ApiPropertyOptional({ example: 100000, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  coverageLimit?: number;

  @ApiProperty({ example: 0, default: 0, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  usedCoverage: number;

  // Provider Information
  @ApiProperty({ type: () => Provider })
  @ManyToOne(() => Provider, { eager: true })
  @JoinColumn({ name: 'providerId' })
  provider: Provider;

  @Column({ type: 'uuid' })
  providerId: string;

  // Treatment Information
  @ApiProperty({
    enum: ClaimType,
    example: ClaimType.MEDICAL,
  })
  @Column({
    type: 'enum',
    enum: ClaimType,
  })
  claimType: ClaimType;

  @ApiProperty({ example: 'Appendectomy', maxLength: 500 })
  @Column({ length: 500 })
  procedure: string;

  @ApiPropertyOptional({ example: 'CPT-44950', maxLength: 50 })
  @Column({ length: 50, nullable: true })
  procedureCode?: string;

  @ApiProperty({ example: 'Acute appendicitis', maxLength: 500 })
  @Column({ length: 500 })
  diagnosis: string;

  @ApiPropertyOptional({ example: 'ICD-K35.80', maxLength: 50 })
  @Column({ length: 50, nullable: true })
  diagnosisCode?: string;

  @ApiProperty({ type: 'string', format: 'date', example: '2024-01-15' })
  @Column({ type: 'date' })
  treatmentDate: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date', example: '2024-01-18' })
  @Column({ type: 'date', nullable: true })
  dischargeDate?: Date;

  @ApiPropertyOptional({ example: 3 })
  @Column({ type: 'int', nullable: true })
  lengthOfStay?: number;

  // Financial Information
  @ApiProperty({ example: 15000, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  claimedAmount: number;

  @ApiPropertyOptional({ example: 12000, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  approvedAmount?: number;

  @ApiProperty({ example: 'USD', default: 'USD', maxLength: 3 })
  @Column({ length: 3, default: 'USD' })
  currency: string;

  // Status & Workflow
  @ApiProperty({
    enum: ClaimStatus,
    default: ClaimStatus.PENDING,
    example: ClaimStatus.PENDING,
  })
  @Column({
    type: 'enum',
    enum: ClaimStatus,
    default: ClaimStatus.PENDING,
  })
  status: ClaimStatus;

  @ApiProperty({
    enum: ClaimPriority,
    default: ClaimPriority.MEDIUM,
    example: ClaimPriority.MEDIUM,
  })
  @Column({
    type: 'enum',
    enum: ClaimPriority,
    default: ClaimPriority.MEDIUM,
  })
  priority: ClaimPriority;

  // Assignment
  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { eager: true, nullable: true })
  @JoinColumn({ name: 'assignedToId' })
  assignedTo?: User;

  @Column({ type: 'uuid', nullable: true })
  assignedToId?: string;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  assignedAt?: Date;

  // Processing Dates
  @ApiProperty({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  submittedAt: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  reviewedAt?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  approvedAt?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  rejectedAt?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  paidAt?: Date;

  // Decision
  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  reviewerNotes?: string;

  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  // Blockchain
  @ApiPropertyOptional({ maxLength: 255 })
  @Column({ length: 255, nullable: true })
  blockchainHash?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @Column({ length: 255, nullable: true })
  transactionHash?: string;

  @ApiProperty({ default: false })
  @Column({ default: false })
  blockchainVerified: boolean;

  // Pre-Authorization (optional relation to avoid circular dependency)
  @Column({ type: 'uuid', nullable: true })
  preAuthorizationId?: string;

  // Relations
  @ApiPropertyOptional({ type: () => [ClaimDocument] })
  @OneToMany(() => ClaimDocument, (document) => document.claim, {
    cascade: true,
  })
  documents?: ClaimDocument[];
}
