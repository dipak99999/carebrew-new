import { Entity, Column, Index, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AdminRole, AdminStatus, PortalType } from '../../../common/types/admin-role.enum';
import { AuditLog } from '../../audit/entities/audit-log.entity';

@Entity('master_user')
@Index(['role', 'status'])
export class AdminUser extends BaseEntity {
  // Portal Types - array of portal types user has access to (e.g., ['patient', 'doctor'])
  @Column({ type: 'json', nullable: true })
  types: string[];

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  password: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  avatar: string;

  @Column({
    type: 'enum',
    enum: AdminRole,
    default: AdminRole.VIEWER,
  })
  role: AdminRole;

  @Column({
    type: 'enum',
    enum: AdminStatus,
    default: AdminStatus.ACTIVE,
  })
  status: AdminStatus;

  // Shared address details (JSON column - used across all portals)
  @Column({ type: 'json', nullable: true })
  addressDetails: {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
  };

  // Shared personal fields
  @Column({ length: 50, nullable: true })
  dateOfBirth: string;

  @Column({ length: 20, nullable: true })
  gender: string;

  @Column({ length: 100, nullable: true })
  nationality: string;

  // Notification preferences (shared)
  @Column({ default: true })
  emailNotifications: boolean;

  @Column({ default: true })
  smsNotifications: boolean;

  @Column({ default: true })
  pushNotifications: boolean;

  // Authentication fields
  @Column({ default: false })
  emailVerified: boolean;

  @Column({ default: false })
  phoneVerified: boolean;

  @Column({ default: false })
  twoFactorEnabled: boolean;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  twoFactorSecret: string;

  @Column({ type: 'char', length: 6, nullable: true })
  @Exclude()
  loginOtp: string;

  @Column({ type: 'timestamp', nullable: true })
  loginOtpExpiresAt: Date;

  // Security fields
  @Column({ type: 'int', default: 0 })
  loginAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lockedUntil: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  refreshToken: string;

  @Column({ type: 'timestamp', nullable: true })
  passwordChangedAt: Date;

  @Column({ default: false })
  mustChangePassword: boolean;

  // Portal access flags - allows same user to have multiple portal access
  @Column({ default: false })
  hasPatientAccess: boolean;

  @Column({ default: false })
  hasDoctorAccess: boolean;

  @Column({ default: false })
  hasHospitalAccess: boolean;

  // JSON columns for portal-specific details
  @Column({ type: 'json', nullable: true })
  patientDetails: {
    passportNumber?: string;
    emergencyContact?: {
      name?: string;
      phone?: string;
      relation?: string;
    };
    medicalProfile?: {
      bloodType?: string;
      allergies?: string[];
      chronicConditions?: string[];
      currentMedications?: string[];
      pastSurgeries?: string[];
    };
    preferences?: {
      language?: string;
      timezone?: string;
      notifications?: {
        email?: boolean;
        sms?: boolean;
        push?: boolean;
      };
    };
    registeredAt?: string;
  };

  @Column({ type: 'json', nullable: true })
  doctorDetails: {
    credentials?: {
      medicalLicenseNumber?: string;
      licenseExpiryDate?: string;
      medicalCouncilRegistration?: string;
      npiNumber?: string;
      deaNumber?: string;
    };
    specialization?: {
      primary?: string;
      sub?: string;
      yearsOfExperience?: number;
    };
    education?: {
      highestDegree?: string;
      university?: string;
      graduationYear?: string;
      certifications?: string;
    };
    practice?: {
      currentHospital?: string;
      consultationFee?: string;
      teleconsultation?: boolean;
      languages?: string;
      consultationHours?: string;
      bio?: string;
    };
    registeredAt?: string;
  };

  @Column({ type: 'json', nullable: true })
  hospitalDetails: {
    hospital?: {
      name?: string;
      email?: string;
      phone?: string;
      type?: string;
      registrationNumber?: string;
      taxId?: string;
      accreditation?: string;
      accreditationNumber?: string;
      yearEstablished?: string;
      website?: string;
    };
    infrastructure?: {
      totalBeds?: number;
      icuBeds?: number;
      operationTheaters?: number;
    };
    staff?: {
      doctors?: number;
      nurses?: number;
    };
    services?: {
      emergency?: boolean;
      emergency24x7?: boolean;
      ambulance?: boolean;
      bloodBank?: boolean;
      pharmacy?: boolean;
      diagnostics?: boolean;
    };
    specialties?: string[];
    registeredAt?: string;
  };

  // Relations
  @OneToMany(() => AuditLog, (auditLog) => auditLog.admin)
  auditLogs: AuditLog[];

  // Computed properties
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get isLocked(): boolean {
    if (!this.lockedUntil) return false;
    return new Date() < this.lockedUntil;
  }
}
