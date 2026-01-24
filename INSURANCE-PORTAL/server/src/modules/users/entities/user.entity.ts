import { Entity, Column, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum UserRole {
  ADMIN = 'admin',
  CLAIMS_REVIEWER = 'claims_reviewer',
  ANALYST = 'analyst',
  COMPLIANCE_OFFICER = 'compliance_officer',
  PAYMENT_PROCESSOR = 'payment_processor',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Entity('users')
@Index(['role'])
@Index(['status'])
export class User extends BaseEntity {
  @ApiProperty({ example: 'John' })
  @Column({ length: 100 })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @Column({ length: 100 })
  lastName: string;

  @ApiProperty({ example: 'john.doe@insurance.com' })
  @Column({ unique: true, length: 255 })
  email: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @Column({ nullable: true, unique: true, length: 20 })
  phone?: string;

  @ApiProperty()
  @Column({ type: 'text' })
  @Exclude()
  password: string;

  @ApiProperty({ default: false })
  @Column({ default: false })
  emailVerified: boolean;

  @ApiProperty({ default: false })
  @Column({ default: false })
  phoneVerified: boolean;

  @ApiProperty({ default: false })
  @Column({ default: false })
  twoFactorEnabled: boolean;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  @Exclude()
  twoFactorSecret?: string;

  @ApiPropertyOptional()
  @Column({ length: 6, nullable: true })
  @Exclude()
  loginOtp?: string;

  @ApiPropertyOptional()
  @Column({ type: 'timestamp', nullable: true })
  loginOtpExpiresAt?: Date;

  @ApiProperty({ default: 0 })
  @Column({ type: 'int', default: 0 })
  loginAttempts: number;

  @ApiPropertyOptional()
  @Column({ type: 'timestamp', nullable: true })
  lockedUntil?: Date;

  @ApiPropertyOptional()
  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt?: Date;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  avatar?: string;

  @ApiPropertyOptional({ example: 'Claims Department' })
  @Column({ length: 100, nullable: true })
  department?: string;

  @ApiPropertyOptional({ example: 'EMP-12345' })
  @Column({ length: 50, nullable: true })
  employeeId?: string;

  @ApiProperty({ default: true })
  @Column({ default: true })
  emailNotifications: boolean;

  @ApiProperty({ default: true })
  @Column({ default: true })
  smsNotifications: boolean;

  @ApiProperty({
    enum: UserRole,
    default: UserRole.ANALYST,
    example: UserRole.ANALYST,
  })
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.ANALYST,
  })
  role: UserRole;

  @ApiProperty({
    enum: UserStatus,
    default: UserStatus.ACTIVE,
    example: UserStatus.ACTIVE,
  })
  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  @Exclude()
  refreshToken?: string;

  // Computed field
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
