import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum HospitalType {
  GENERAL = 'general',
  SPECIALTY = 'specialty',
  MULTI_SPECIALTY = 'multi_specialty',
  TEACHING = 'teaching',
  RESEARCH = 'research',
  REHABILITATION = 'rehabilitation',
  PSYCHIATRIC = 'psychiatric',
  PEDIATRIC = 'pediatric',
  MATERNITY = 'maternity',
}

@Entity('hospitals')
@Index(['registrationNumber'], { unique: true })
@Index(['email'], { unique: true })
export class Hospital extends BaseEntity {
  // Basic Information
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'registration_number', type: 'varchar', length: 100, unique: true })
  registrationNumber: string;

  @Column({ type: 'enum', enum: HospitalType })
  type: HospitalType;

  // Contact Information
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ name: 'emergency_phone', type: 'varchar', length: 20, nullable: true })
  emergencyPhone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  website: string;

  // Address
  @Column({ type: 'json' })
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };

  // Facilities
  @Column({ name: 'total_beds', type: 'int' })
  totalBeds: number;

  @Column({ name: 'icu_beds', type: 'int' })
  icuBeds: number;

  @Column({ name: 'operation_theaters', type: 'int' })
  operationTheaters: number;

  @Column({ type: 'json', nullable: true })
  departments: string[]; // Array of department names

  @Column({ type: 'json', nullable: true })
  specializations: string[]; // Array of specializations offered

  @Column({ type: 'json', nullable: true })
  facilities: string[]; // Array of facilities (e.g., Pharmacy, Laboratory, Radiology)

  // Accreditations & Certifications
  @Column({ type: 'json', nullable: true })
  accreditations: Array<{
    name: string;
    issuingBody: string;
    issueDate: string;
    expiryDate?: string;
    certificateNumber?: string;
  }>;

  @Column({ type: 'json', nullable: true })
  certifications: Array<{
    name: string;
    issuingBody: string;
    issueDate: string;
    expiryDate?: string;
    certificateNumber?: string;
  }>;

  // Settings
  @Column({ name: 'working_hours', type: 'json', nullable: true })
  workingHours: {
    [key: string]: {
      open: string;
      close: string;
      is24Hours?: boolean;
    };
  };

  @Column({ name: 'emergency_services', type: 'boolean', default: true })
  emergencyServices: boolean;

  @Column({ name: 'ambulance_service', type: 'boolean', default: false })
  ambulanceService: boolean;

  // Financial Information
  @Column({ name: 'tax_id', type: 'varchar', length: 100, nullable: true })
  taxId: string;

  @Column({ name: 'bank_account', type: 'json', nullable: true })
  bankAccount: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    ifscCode?: string;
    swiftCode?: string;
    routingNumber?: string;
  };

  // Compliance
  @Column({ name: 'compliance_score', type: 'decimal', precision: 5, scale: 2, nullable: true })
  complianceScore: number;

  @Column({ name: 'last_compliance_check', type: 'timestamp', nullable: true })
  lastComplianceCheck: Date;

  // Branding & Localization
  @Column({ type: 'text', nullable: true })
  logo: string; // URL or Base64

  @Column({ type: 'varchar', length: 50, default: 'UTC' })
  timezone: string;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ name: 'default_language', type: 'varchar', length: 10, default: 'en' })
  defaultLanguage: string;

  // Additional Settings
  @Column({ type: 'json', nullable: true })
  settings: {
    allowOnlineBooking?: boolean;
    requireInsurance?: boolean;
    autoAssignDoctor?: boolean;
    enableTelemedicine?: boolean;
    [key: string]: any;
  };
}
