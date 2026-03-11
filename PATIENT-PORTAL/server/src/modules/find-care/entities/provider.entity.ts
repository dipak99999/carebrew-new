import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { TreatmentPlan } from '../../treatments/entities/treatment-plan.entity';

export enum ProviderType {
  DOCTOR = 'doctor',
  HOSPITAL = 'hospital',
  AGENCY = 'agency',
}

export enum ProviderStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

export enum AffiliationType {
  INDEPENDENT = 'independent',
  HOSPITAL_AFFILIATED = 'hospital_affiliated',
}

export enum SourceType {
  SUPER_ADMIN = 'super_admin',
  HOSPITAL_ADMIN = 'hospital_admin',
  AGENCY_ADMIN = 'agency_admin',
}

@Entity('providers')
@Index(['type', 'status'])
@Index(['country', 'city'])
@Index(['affiliationType'])
@Index(['hospitalId'])
@Index(['sourceType', 'sourceId'])
export class Provider extends BaseEntity {
  @Column({
    type: 'enum',
    enum: ProviderType,
  })
  type: ProviderType;

  // Affiliation tracking
  @Column({
    type: 'enum',
    enum: AffiliationType,
    default: AffiliationType.INDEPENDENT,
  })
  affiliationType: AffiliationType;

  @Column({ type: 'varchar', length: 36, nullable: true })
  hospitalId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  hospitalName: string;

  // Source tracking (which portal created this provider)
  @Column({
    type: 'enum',
    enum: SourceType,
    nullable: true,
  })
  sourceType: SourceType;

  @Column({ type: 'varchar', length: 36, nullable: true })
  sourceId: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 255, nullable: true })
  specialty: string;

  @Column({ type: 'json', nullable: true })
  specialties: string[];

  // Location
  @Column({ length: 255 })
  address: string;

  @Column({ length: 100 })
  city: string;

  @Column({ length: 100, nullable: true })
  state: string;

  @Column({ length: 100 })
  country: string;

  @Column({ length: 20, nullable: true })
  postalCode: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  // Contact
  @Column({ length: 255 })
  email: string;

  @Column({ length: 20 })
  phone: string;

  @Column({ type: 'text', nullable: true })
  website: string;

  // Ratings & Reviews
  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ type: 'int', default: 0 })
  reviewCount: number;

  // Verification
  @Column({ default: false })
  verified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ type: 'text', nullable: true })
  blockchainCredentialHash: string;

  // Accreditations
  @Column({ type: 'json', nullable: true })
  accreditations: string[]; // JCI, NABH, ISO, etc.

  @Column({ type: 'json', nullable: true })
  certifications: any[];

  // Performance Metrics
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  successRate: number;

  @Column({ type: 'int', default: 0 })
  procedureCount: number;

  @Column({ type: 'int', default: 0 })
  patientCount: number;

  // Pricing
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  priceRangeMin: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  priceRangeMax: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  // Languages
  @Column({ type: 'json', nullable: true })
  languagesSpoken: string[];

  // Media
  @Column({ type: 'text', nullable: true })
  avatar: string;

  @Column({ type: 'json', nullable: true })
  photos: string[];

  @Column({ type: 'json', nullable: true })
  videos: string[];

  // Availability
  @Column({ type: 'json', nullable: true })
  workingHours: any;

  @Column({ default: true })
  acceptingNewPatients: boolean;

  // Insurance
  @Column({ type: 'json', nullable: true })
  insuranceAccepted: string[];

  // Additional Info
  @Column({ type: 'json', nullable: true })
  facilities: string[];

  @Column({ type: 'json', nullable: true })
  services: string[];

  @Column({ type: 'int', nullable: true })
  yearsOfExperience: number;

  @Column({ type: 'text', nullable: true })
  education: string;

  @Column({
    type: 'enum',
    enum: ProviderStatus,
    default: ProviderStatus.PENDING_VERIFICATION,
  })
  status: ProviderStatus;

  // Relations
  @OneToMany(() => TreatmentPlan, (treatment) => treatment.provider)
  treatments: TreatmentPlan[];
}
