import { Entity, Column, Index, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AdminRole, AdminStatus, PortalType } from '../../../common/types/admin-role.enum';
import { AuditLog } from '../../audit/entities/audit-log.entity';

@Entity('master_user')
@Index(['role', 'status'])
@Index(['type'])
export class AdminUser extends BaseEntity {
  // Portal Type - differentiates between hospital, doctor, patient, etc.
  @Column({
    type: 'enum',
    enum: PortalType,
    default: PortalType.SUPER_ADMIN,
  })
  type: PortalType;

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ type: 'text' })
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

  // Hospital-specific fields (nullable for non-hospital types)
  @Column({ length: 255, nullable: true })
  hospitalName: string;

  @Column({ length: 255, nullable: true })
  hospitalEmail: string;

  @Column({ length: 20, nullable: true })
  hospitalPhone: string;

  @Column({ type: 'text', nullable: true })
  hospitalAddress: string;

  @Column({ length: 100, nullable: true })
  city: string;

  @Column({ length: 100, nullable: true })
  state: string;

  @Column({ length: 100, nullable: true })
  country: string;

  @Column({ length: 20, nullable: true })
  pincode: string;

  @Column({ length: 100, nullable: true })
  hospitalType: string;

  @Column({ length: 100, nullable: true })
  registrationNumber: string;

  @Column({ length: 100, nullable: true })
  taxId: string;

  @Column({ length: 100, nullable: true })
  accreditation: string;

  @Column({ length: 100, nullable: true })
  accreditationNumber: string;

  @Column({ length: 10, nullable: true })
  yearEstablished: string;

  @Column({ length: 255, nullable: true })
  websiteUrl: string;

  @Column({ type: 'int', nullable: true })
  totalBeds: number;

  @Column({ type: 'int', nullable: true })
  icuBeds: number;

  @Column({ type: 'int', nullable: true })
  operationTheaters: number;

  @Column({ type: 'text', nullable: true })
  specialties: string;

  @Column({ default: false })
  hasEmergency: boolean;

  @Column({ default: false })
  emergencyOpen24x7: boolean;

  @Column({ default: false })
  hasAmbulance: boolean;

  @Column({ default: false })
  hasBloodBank: boolean;

  @Column({ default: false })
  hasPharmacy: boolean;

  @Column({ default: false })
  hasDiagnostics: boolean;

  @Column({ type: 'int', nullable: true })
  numberOfDoctors: number;

  @Column({ type: 'int', nullable: true })
  numberOfNurses: number;

  // Doctor-specific fields (nullable for non-doctor types)
  @Column({ length: 100, nullable: true })
  medicalLicenseNumber: string;

  @Column({ length: 50, nullable: true })
  licenseExpiryDate: string;

  @Column({ length: 255, nullable: true })
  medicalCouncilRegistration: string;

  @Column({ length: 50, nullable: true })
  npiNumber: string;

  @Column({ length: 50, nullable: true })
  deaNumber: string;

  @Column({ length: 100, nullable: true })
  primarySpecialization: string;

  @Column({ length: 100, nullable: true })
  subSpecialization: string;

  @Column({ type: 'int', nullable: true })
  yearsOfExperience: number;

  @Column({ length: 100, nullable: true })
  highestDegree: string;

  @Column({ length: 255, nullable: true })
  university: string;

  @Column({ length: 10, nullable: true })
  graduationYear: string;

  @Column({ type: 'text', nullable: true })
  additionalCertifications: string;

  @Column({ length: 255, nullable: true })
  currentHospital: string;

  @Column({ length: 50, nullable: true })
  consultationFee: string;

  @Column({ default: false })
  availableForTeleconsultation: boolean;

  @Column({ length: 255, nullable: true })
  languagesSpoken: string;

  @Column({ length: 100, nullable: true })
  consultationHours: string;

  @Column({ type: 'text', nullable: true })
  professionalBio: string;

  @Column({ length: 50, nullable: true })
  dateOfBirth: string;

  @Column({ length: 20, nullable: true })
  gender: string;

  @Column({ type: 'text', nullable: true })
  address: string;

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
