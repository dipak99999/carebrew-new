import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Claim } from './claim.entity';
import { User } from '../../users/entities/user.entity';

export enum DocumentType {
  MEDICAL_RECORD = 'medical_record',
  ITEMIZED_BILL = 'itemized_bill',
  DISCHARGE_SUMMARY = 'discharge_summary',
  PRESCRIPTION = 'prescription',
  LAB_REPORT = 'lab_report',
  IMAGING = 'imaging',
  PRE_AUTHORIZATION = 'pre_authorization',
  OTHER = 'other',
}

export enum DocumentStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

@Entity('claim_documents')
@Index(['claimId'])
@Index(['status'])
@Index(['documentType'])
export class ClaimDocument extends BaseEntity {
  // Claim Relation
  @ApiProperty({ type: () => Claim })
  @ManyToOne(() => Claim, (claim) => claim.documents, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'claimId' })
  claim: Claim;

  @Column({ type: 'uuid' })
  claimId: string;

  // Document Information
  @ApiProperty({
    enum: DocumentType,
    example: DocumentType.MEDICAL_RECORD,
  })
  @Column({
    type: 'enum',
    enum: DocumentType,
  })
  documentType: DocumentType;

  @ApiProperty({ example: 'medical_report_2024.pdf', maxLength: 500 })
  @Column({ length: 500 })
  fileName: string;

  @ApiPropertyOptional({ example: 1024000, type: 'string' })
  @Column({ type: 'bigint', nullable: true })
  fileSize?: number;

  @ApiPropertyOptional({ example: 'application/pdf', maxLength: 100 })
  @Column({ length: 100, nullable: true })
  mimeType?: string;

  @ApiProperty({ example: '/uploads/claims/123/document.pdf' })
  @Column({ type: 'text' })
  fileUrl: string;

  // Verification
  @ApiProperty({
    enum: DocumentStatus,
    default: DocumentStatus.PENDING,
    example: DocumentStatus.PENDING,
  })
  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.PENDING,
  })
  status: DocumentStatus;

  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verifiedById' })
  verifiedBy?: User;

  @Column({ type: 'uuid', nullable: true })
  verifiedById?: string;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  @ApiPropertyOptional({ maxLength: 255 })
  @Column({ length: 255, nullable: true })
  documentHash?: string;

  // Upload Information
  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'uploadedById' })
  uploadedBy?: User;

  @Column({ type: 'uuid', nullable: true })
  uploadedById?: string;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  uploadedAt: Date;
}
