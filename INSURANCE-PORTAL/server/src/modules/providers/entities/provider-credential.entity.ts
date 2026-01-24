import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Provider } from './provider.entity';
import { User } from '../../users/entities/user.entity';

export enum CredentialType {
  LICENSE = 'license',
  CERTIFICATION = 'certification',
  ACCREDITATION = 'accreditation',
  INSURANCE = 'insurance',
  OTHER = 'other',
}

export enum CredentialStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
  SUSPENDED = 'suspended',
}

@Entity('provider_credentials')
@Index(['providerId'])
@Index(['credentialType'])
@Index(['status'])
@Index(['expiryDate'])
export class ProviderCredential extends BaseEntity {
  // Provider Relation
  @ApiProperty({ type: () => Provider })
  @ManyToOne(() => Provider, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'providerId' })
  provider: Provider;

  @Column({ type: 'uuid' })
  providerId: string;

  // Credential Information
  @ApiProperty({
    enum: CredentialType,
    example: CredentialType.LICENSE,
    description: 'Type of credential',
  })
  @Column({
    type: 'enum',
    enum: CredentialType,
  })
  credentialType: CredentialType;

  @ApiProperty({ example: 'LIC-12345-6789', maxLength: 200 })
  @Column({ length: 200 })
  credentialNumber: string;

  @ApiProperty({ example: 'State Medical Board', maxLength: 300 })
  @Column({ length: 300 })
  issuingAuthority: string;

  @ApiProperty({ type: 'string', format: 'date', example: '2020-01-01' })
  @Column({ type: 'date' })
  issueDate: Date;

  @ApiProperty({ type: 'string', format: 'date', example: '2025-12-31' })
  @Column({ type: 'date' })
  expiryDate: Date;

  @ApiProperty({
    enum: CredentialStatus,
    default: CredentialStatus.ACTIVE,
    example: CredentialStatus.ACTIVE,
  })
  @Column({
    type: 'enum',
    enum: CredentialStatus,
    default: CredentialStatus.ACTIVE,
  })
  status: CredentialStatus;

  // Document Information
  @ApiPropertyOptional({ example: '/uploads/credentials/document.pdf' })
  @Column({ type: 'text', nullable: true })
  documentUrl?: string;

  @ApiPropertyOptional({ maxLength: 255, description: 'SHA-256 hash of document' })
  @Column({ length: 255, nullable: true })
  documentHash?: string;

  // Verification
  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verifiedById' })
  verifiedBy?: User;

  @Column({ type: 'uuid', nullable: true })
  verifiedById?: string;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  notes?: string;
}
