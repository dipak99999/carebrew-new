import { Entity, Column, Index } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum ProviderType {
  HOSPITAL = 'hospital',
  CLINIC = 'clinic',
  PHARMACY = 'pharmacy',
  LAB = 'lab',
  INDIVIDUAL_DOCTOR = 'individual_doctor',
}

export enum NetworkStatus {
  IN_NETWORK = 'in_network',
  OUT_OF_NETWORK = 'out_of_network',
  PREFERRED = 'preferred',
  SUSPENDED = 'suspended',
}

export enum VerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

@Entity('providers')
@Index(['networkStatus'])
@Index(['verificationStatus'])
@Index(['country'])
export class Provider extends BaseEntity {
  @ApiProperty({
    enum: ProviderType,
    example: ProviderType.HOSPITAL,
    description: 'Type of healthcare provider',
  })
  @Column({
    type: 'enum',
    enum: ProviderType,
  })
  providerType: ProviderType;

  @ApiProperty({ example: 'City General Hospital', maxLength: 500 })
  @Column({ length: 500 })
  name: string;

  @ApiProperty({
    example: 'PROV-2024-12345',
    maxLength: 100,
    description: 'Unique provider identifier',
  })
  @Column({ unique: true, length: 100 })
  providerId: string;

  @ApiProperty({ example: 'contact@cityhospital.com', maxLength: 255 })
  @Column({ length: 255 })
  email: string;

  @ApiProperty({ example: '+1234567890', maxLength: 50 })
  @Column({ length: 50 })
  phone: string;

  @ApiProperty({ example: 'United States', maxLength: 100 })
  @Column({ length: 100 })
  country: string;

  @ApiProperty({
    enum: NetworkStatus,
    default: NetworkStatus.OUT_OF_NETWORK,
    example: NetworkStatus.IN_NETWORK,
  })
  @Column({
    type: 'enum',
    enum: NetworkStatus,
    default: NetworkStatus.OUT_OF_NETWORK,
  })
  networkStatus: NetworkStatus;

  @ApiProperty({
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
    example: VerificationStatus.VERIFIED,
  })
  @Column({
    type: 'enum',
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
  })
  verificationStatus: VerificationStatus;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  @ApiProperty({ example: 0, default: 0 })
  @Column({ type: 'int', default: 0 })
  totalClaims: number;

  @ApiProperty({ example: 0, default: 0 })
  @Column({ type: 'int', default: 0 })
  approvedClaims: number;

  @ApiProperty({ example: 0, default: 0 })
  @Column({ type: 'int', default: 0 })
  rejectedClaims: number;

  @ApiProperty({ example: 0, default: 0, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalClaimValue: number;

  @ApiProperty({ example: 0, default: 0, type: 'number' })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  approvalRate: number;

  @ApiProperty({ example: false, default: false })
  @Column({ default: false })
  isFlagged: boolean;

  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  flagReason?: string;
}
