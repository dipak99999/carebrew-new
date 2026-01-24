import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Claim } from '../../claims/entities/claim.entity';
import { Provider } from '../../providers/entities/provider.entity';
import { User } from '../../users/entities/user.entity';

export enum PreAuthStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  DENIED = 'denied',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

export enum UrgencyLevel {
  ROUTINE = 'routine',
  URGENT = 'urgent',
  EMERGENCY = 'emergency',
}

@Entity('pre_authorizations')
@Index(['patientId'])
@Index(['policyNumber'])
@Index(['status'])
@Index(['providerId'])
export class PreAuthorization extends BaseEntity {
  @ApiProperty({
    example: 'AUTH-2026-00001',
    maxLength: 50,
    description: 'Unique authorization number',
  })
  @Column({ unique: true, length: 50 })
  authNumber: string;

  // Patient Information
  @ApiProperty({ example: 'John Doe', maxLength: 200 })
  @Column({ length: 200 })
  patientName: string;

  @ApiProperty({ example: 'PAT-123456', maxLength: 50 })
  @Column({ length: 50 })
  patientId: string;

  @ApiProperty({ example: 'POL-987654', maxLength: 100 })
  @Column({ length: 100 })
  policyNumber: string;

  // Provider Information
  @ApiProperty({ type: () => Provider })
  @ManyToOne(() => Provider, { eager: true })
  @JoinColumn({ name: 'providerId' })
  provider: Provider;

  @Column({ type: 'uuid' })
  providerId: string;

  // Treatment Information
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

  // Financial Information
  @ApiProperty({ example: 15000, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  estimatedCost: number;

  @ApiPropertyOptional({ example: 12000, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  approvedAmount?: number;

  // Status & Workflow
  @ApiProperty({
    enum: PreAuthStatus,
    default: PreAuthStatus.PENDING,
    example: PreAuthStatus.PENDING,
  })
  @Column({
    type: 'enum',
    enum: PreAuthStatus,
    default: PreAuthStatus.PENDING,
  })
  status: PreAuthStatus;

  @ApiProperty({
    enum: UrgencyLevel,
    default: UrgencyLevel.ROUTINE,
    example: UrgencyLevel.ROUTINE,
  })
  @Column({
    type: 'enum',
    enum: UrgencyLevel,
    default: UrgencyLevel.ROUTINE,
  })
  urgencyLevel: UrgencyLevel;

  // Processing Dates
  @ApiProperty({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  requestedDate: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  approvedDate?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  expiryDate?: Date;

  // Medical Necessity
  @ApiProperty({ type: 'string' })
  @Column({ type: 'text' })
  medicalNecessityJustification: string;

  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  reviewerNotes?: string;

  // Reviewer
  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { eager: true, nullable: true })
  @JoinColumn({ name: 'reviewedById' })
  reviewedBy?: User;

  @Column({ type: 'uuid', nullable: true })
  reviewedById?: string;

  // Coverage Analysis
  @ApiPropertyOptional({ type: Object })
  @Column({ type: 'json', nullable: true })
  coverageAnalysis?: {
    isWithinCoverage: boolean;
    coverageLimit: number;
    usedCoverage: number;
    remainingCoverage: number;
    exclusions: string[];
    requiresReview: boolean;
  };

  @ApiProperty({ default: false })
  @Column({ default: false })
  isWithinCoverage: boolean;

  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  denialReason?: string;

  // Optional Claim Relation
  @ApiPropertyOptional({ type: () => Claim })
  @ManyToOne(() => Claim, { nullable: true })
  @JoinColumn({ name: 'claimId' })
  claim?: Claim;

  @Column({ type: 'uuid', nullable: true })
  claimId?: string;
}
