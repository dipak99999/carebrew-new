import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum ComplianceType {
  HIPAA = 'hipaa',
  SOC2 = 'soc2',
  GDPR = 'gdpr',
  OTHER = 'other',
}

export enum ComplianceStatus {
  COMPLIANT = 'compliant',
  NON_COMPLIANT = 'non_compliant',
  NEEDS_REVIEW = 'needs_review',
  N_A = 'n_a',
}

@Entity('compliance_checks')
@Index(['checkType'])
@Index(['entityType'])
@Index(['entityId'])
@Index(['status'])
@Index(['checkedAt'])
export class ComplianceCheck extends BaseEntity {
  @ApiProperty({ enum: ComplianceType, example: ComplianceType.HIPAA })
  @Column({
    type: 'enum',
    enum: ComplianceType,
  })
  checkType: ComplianceType;

  @ApiProperty({ example: 'claim' })
  @Column({ length: 100 })
  entityType: string;

  @ApiProperty()
  @Column('uuid')
  entityId: string;

  @ApiProperty({ enum: ComplianceStatus, example: ComplianceStatus.COMPLIANT })
  @Column({
    type: 'enum',
    enum: ComplianceStatus,
  })
  status: ComplianceStatus;

  @ApiProperty()
  @Column({ type: 'timestamp' })
  checkedAt: Date;

  @ApiPropertyOptional()
  @ManyToOne(() => User, { eager: true, nullable: true })
  @JoinColumn({ name: 'checkedById' })
  checkedBy?: User;

  @ApiPropertyOptional()
  @Column('uuid', { nullable: true })
  checkedById?: string;

  @ApiProperty({ example: { phiEncrypted: true, auditTrailExists: true } })
  @Column({ type: 'json' })
  findings: any;

  @ApiPropertyOptional({ type: [String], example: ['Missing encryption on field X'] })
  @Column({ type: 'simple-array', nullable: true })
  violations?: string[];

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  remediationNotes?: string;
}
