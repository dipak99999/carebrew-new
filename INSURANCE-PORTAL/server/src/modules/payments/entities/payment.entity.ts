import {
  Entity,
  Column,
  Index,
  OneToOne,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Claim } from '../../claims/entities/claim.entity';
import { User } from '../../users/entities/user.entity';

export enum PaymentStatus {
  PENDING = 'pending',
  SCHEDULED = 'scheduled',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum PaymentMethod {
  BANK_TRANSFER = 'bank_transfer',
  CHECK = 'check',
  ACH = 'ach',
  WIRE_TRANSFER = 'wire_transfer',
  CREDIT_CARD = 'credit_card',
  OTHER = 'other',
}

@Entity('payments')
@Index(['status'])
@Index(['scheduledDate'])
export class Payment extends BaseEntity {
  @ApiProperty({
    example: 'PAY-2026-00001',
    maxLength: 50,
    description: 'Unique payment number',
  })
  @Column({ unique: true, length: 50 })
  paymentNumber: string;

  // Relation to Claim
  @ApiProperty({ type: () => Claim })
  @OneToOne(() => Claim, { eager: true })
  @JoinColumn({ name: 'claimId' })
  claim: Claim;

  @Column({ type: 'uuid', unique: true })
  claimId: string;

  // Financial Information
  @ApiProperty({ example: 15000, type: 'number' })
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @ApiProperty({ example: 'USD', default: 'USD', maxLength: 3 })
  @Column({ length: 3, default: 'USD' })
  currency: string;

  @ApiProperty({
    enum: PaymentMethod,
    example: PaymentMethod.BANK_TRANSFER,
  })
  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  paymentMethod: PaymentMethod;

  // Status & Workflow
  @ApiProperty({
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
    example: PaymentStatus.PENDING,
  })
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  // Schedule & Processing Dates
  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  scheduledDate?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  processedDate?: Date;

  // Recipient Information
  @ApiProperty({ example: 'City General Hospital', maxLength: 500 })
  @Column({ length: 500 })
  recipientName: string;

  @ApiPropertyOptional({ example: '1234567890', maxLength: 100 })
  @Column({ length: 100, nullable: true })
  recipientAccount?: string;

  @ApiPropertyOptional({ example: 'Bank of America', maxLength: 200 })
  @Column({ length: 200, nullable: true })
  recipientBank?: string;

  // Transaction Details
  @ApiPropertyOptional({ example: 'TXN-123456789', maxLength: 100 })
  @Column({ length: 100, nullable: true })
  transactionId?: string;

  @ApiPropertyOptional({ example: 'CONF-987654321', maxLength: 100 })
  @Column({ length: 100, nullable: true })
  confirmationNumber?: string;

  @ApiPropertyOptional({ type: 'string' })
  @Column({ type: 'text', nullable: true })
  notes?: string;

  // Processing User
  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { eager: true, nullable: true })
  @JoinColumn({ name: 'processedById' })
  processedBy?: User;

  @Column({ type: 'uuid', nullable: true })
  processedById?: string;

  // Blockchain
  @ApiPropertyOptional({ maxLength: 255 })
  @Column({ length: 255, nullable: true })
  blockchainHash?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @Column({ length: 255, nullable: true })
  transactionHash?: string;

  @ApiProperty({ default: false })
  @Column({ default: false })
  blockchainVerified: boolean;
}
