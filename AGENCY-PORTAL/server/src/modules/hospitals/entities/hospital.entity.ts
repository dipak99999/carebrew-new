import {
  Entity,
  Column,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { HospitalSpecialty } from './hospital-specialty.entity';
import { AgencyHospitalPartnership } from './agency-hospital-partnership.entity';

export enum HospitalStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING_VERIFICATION = 'pending_verification',
}

export enum AccreditationType {
  JCI = 'jci', // Joint Commission International
  ISO = 'iso',
  NABH = 'nabh', // National Accreditation Board for Hospitals (India)
  TEMOS = 'temos',
  ACHSI = 'achsi', // Australian Council on Healthcare Standards International
}

@Entity('hospitals')
@Index(['addressCity', 'addressCountry'])
export class Hospital extends BaseEntity {
  // Basic Information
  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ length: 255, nullable: true })
  website?: string;

  @Column({ length: 50, nullable: true })
  phone?: string;

  @Column({ length: 255, nullable: true })
  email?: string;

  // Address
  @Column({ type: 'text', nullable: true })
  addressStreet?: string;

  @Column({ length: 100, nullable: true })
  addressCity?: string;

  @Column({ length: 100, nullable: true })
  addressState?: string;

  @Column({ length: 100 })
  addressCountry: string;

  @Column({ length: 20, nullable: true })
  addressZip?: string;

  // Location
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;

  // Accreditations & Certifications
  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Accreditation types (JCI, ISO, NABH, etc.)',
  })
  accreditations?: string[];

  @Column({ type: 'text', nullable: true })
  certificationDetails?: string;

  // Specialties & Facilities
  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Main specialties offered',
  })
  specialties?: string[];

  @Column({ type: 'int', nullable: true })
  bedCount?: number;

  @Column({ type: 'int', nullable: true })
  doctorCount?: number;

  @Column({ type: 'int', nullable: true })
  foundedYear?: number;

  // Services & Amenities
  @Column({ type: 'boolean', default: false })
  hasEmergencyServices: boolean;

  @Column({ type: 'boolean', default: false })
  hasAmbulanceServices: boolean;

  @Column({ type: 'boolean', default: false })
  hasPharmacy: boolean;

  @Column({ type: 'boolean', default: false })
  hasLaboratory: boolean;

  @Column({ type: 'boolean', default: false })
  hasRadiology: boolean;

  @Column({ type: 'boolean', default: false })
  hasIcu: boolean;

  @Column({ type: 'boolean', default: false })
  hasNicu: boolean;

  @Column({ type: 'boolean', default: false })
  hasBloodBank: boolean;

  @Column({ type: 'boolean', default: false })
  hasTranslationServices: boolean;

  @Column({ type: 'boolean', default: false })
  hasInternationalPatientDepartment: boolean;

  @Column({ type: 'boolean', default: false })
  hasAirportPickup: boolean;

  @Column({ type: 'boolean', default: false })
  hasAccommodation: boolean;

  // Languages Spoken
  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Languages spoken by staff',
  })
  languagesSpoken?: string[];

  // Ratings & Reviews
  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  rating?: number;

  @Column({ type: 'int', default: 0 })
  reviewCount: number;

  // Commission Settings
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    comment: 'Default commission percentage',
  })
  defaultCommissionRate?: number;

  @Column({
    type: 'enum',
    enum: ['percentage', 'flat', 'tiered'],
    default: 'percentage',
  })
  commissionType: string;

  // Media
  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Array of image URLs',
  })
  images?: string[];

  @Column({ length: 500, nullable: true })
  logoUrl?: string;

  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Array of video URLs',
  })
  videos?: string[];

  // Additional Information
  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({
    type: 'enum',
    enum: HospitalStatus,
    default: HospitalStatus.ACTIVE,
  })
  status: HospitalStatus;

  @Column({ type: 'boolean', default: true })
  isVerified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  // Relationships
  @OneToMany(
    () => HospitalSpecialty,
    (specialty) => specialty.hospital,
    { cascade: true },
  )
  proceduresList: HospitalSpecialty[];

  @OneToMany(
    () => AgencyHospitalPartnership,
    (partnership) => partnership.hospital,
  )
  partnerships: AgencyHospitalPartnership[];
}
