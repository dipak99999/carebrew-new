import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum AuditAction {
  CREATED = 'created',
  UPDATED = 'updated',
  DELETED = 'deleted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  VERIFIED = 'verified',
  PAID = 'paid',
  SUBMITTED = 'submitted',
  ASSIGNED = 'assigned',
  INVESTIGATED = 'investigated',
  RESOLVED = 'resolved',
  PROCESSED = 'processed',
}

@Entity('audit_logs')
@Index(['entityType'])
@Index(['entityId'])
@Index(['userId'])
@Index(['timestamp'])
@Index(['action'])
@Index(['entityType', 'entityId'])
export class AuditLog extends BaseEntity {
  @ApiProperty({ example: 'claim' })
  @Column({ length: 100 })
  entityType: string;

  @ApiProperty()
  @Column('uuid')
  entityId: string;

  @ApiProperty({ enum: AuditAction, example: AuditAction.CREATED })
  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action: AuditAction;

  @ApiProperty()
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty()
  @Column('uuid')
  userId: string;

  @ApiProperty({ example: { before: {}, after: {} } })
  @Column({ type: 'json', nullable: true })
  changes: any;

  @ApiPropertyOptional({ example: '192.168.1.1' })
  @Column({ length: 45, nullable: true })
  ipAddress?: string;

  @ApiPropertyOptional({ example: 'Mozilla/5.0...' })
  @Column({ type: 'text', nullable: true })
  userAgent?: string;

  @ApiProperty()
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;

  @ApiPropertyOptional()
  @Column({ length: 64, nullable: true })
  blockchainHash?: string;

  @ApiPropertyOptional()
  @Column({ length: 66, nullable: true })
  transactionHash?: string;

  @ApiProperty({ default: false })
  @Column({ default: false })
  blockchainVerified: boolean;
}
