import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Hospital } from './hospital.entity';
import { Agency } from '../../settings/entities/agency.entity';

export enum PartnershipStatus {
  ACTIVE = 'active',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
  TERMINATED = 'terminated',
}

export enum CommissionStructure {
  PERCENTAGE = 'percentage',
  FLAT = 'flat',
  TIERED = 'tiered',
}

@Entity('agency_hospital_partnerships')
@Index(['agencyId', 'hospitalId'], { unique: true })
@Index(['agencyId', 'status'])
export class AgencyHospitalPartnership extends BaseEntity {
  // Agency Relationship
  @Column({ type: 'uuid' })
  agencyId: string;

  @ManyToOne(() => Agency, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agencyId' })
  agency: Agency;

  // Hospital Relationship
  @Column({ type: 'uuid' })
  hospitalId: string;

  @ManyToOne(() => Hospital, (hospital) => hospital.partnerships, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'hospitalId' })
  hospital: Hospital;

  // Partnership Status
  @Column({
    type: 'enum',
    enum: PartnershipStatus,
    default: PartnershipStatus.PENDING,
  })
  status: PartnershipStatus;

  // Commission Settings
  @Column({
    type: 'enum',
    enum: CommissionStructure,
    default: CommissionStructure.PERCENTAGE,
  })
  commissionStructure: CommissionStructure;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    comment: 'Commission rate percentage or flat amount',
  })
  commissionRate?: number;

  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Tiered commission structure: [{min, max, rate}]',
  })
  tieredRates?: Array<{
    min: number;
    max: number | null;
    rate: number;
  }>;

  // Payment Terms
  @Column({
    type: 'int',
    default: 30,
    comment: 'Commission due days after treatment completion',
  })
  commissionDueDays: number;

  @Column({
    type: 'enum',
    enum: ['net30', 'net45', 'net60', 'net90', 'immediate'],
    default: 'net30',
  })
  paymentTerms: string;

  // Contract Details
  @Column({ type: 'date', nullable: true })
  contractStartDate?: Date;

  @Column({ type: 'date', nullable: true })
  contractEndDate?: Date;

  @Column({ type: 'boolean', default: false })
  autoRenew: boolean;

  @Column({ type: 'text', nullable: true })
  contractDocumentUrl?: string;

  // Performance Metrics
  @Column({ type: 'int', default: 0 })
  totalReferrals: number;

  @Column({ type: 'int', default: 0 })
  completedTreatments: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    comment: 'Total revenue generated',
  })
  totalRevenue: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    comment: 'Total commission earned',
  })
  totalCommission: number;

  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    nullable: true,
    comment: 'Average rating from patients',
  })
  averageRating?: number;

  // Special Terms
  @Column({ type: 'boolean', default: false })
  exclusivePartnership: boolean;

  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Special benefits or perks',
  })
  specialBenefits?: string[];

  @Column({ type: 'text', nullable: true })
  notes?: string;

  // Contact Information
  @Column({ length: 255, nullable: true })
  hospitalContactName?: string;

  @Column({ length: 255, nullable: true })
  hospitalContactEmail?: string;

  @Column({ length: 50, nullable: true })
  hospitalContactPhone?: string;

  // Audit Fields
  @Column({ type: 'uuid', nullable: true })
  createdBy?: string;

  @Column({ type: 'uuid', nullable: true })
  approvedBy?: string;

  @Column({ type: 'timestamp', nullable: true })
  approvedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastReviewedAt?: Date;
}
