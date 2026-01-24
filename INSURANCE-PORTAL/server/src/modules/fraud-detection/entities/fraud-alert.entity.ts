import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Claim } from '../../claims/entities/claim.entity';
import { User } from '../../users/entities/user.entity';

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum DetectionType {
  DUPLICATE = 'duplicate',
  BILLING_ANOMALY = 'billing_anomaly',
  PROVIDER_COLLUSION = 'provider_collusion',
  TIMELINE_INCONSISTENCY = 'timeline_inconsistency',
  THRESHOLD_BREACH = 'threshold_breach',
  MANUAL = 'manual',
}

export enum FraudAlertStatus {
  PENDING = 'pending',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  FALSE_POSITIVE = 'false_positive',
}

@Entity('fraud_alerts')
@Index(['riskLevel'])
@Index(['status'])
@Index(['detectedAt'])
export class FraudAlert extends BaseEntity {
  // Relation to Claim
  @ApiProperty({ type: () => Claim })
  @OneToOne(() => Claim, { eager: true })
  @JoinColumn({ name: 'claimId' })
  claim: Claim;

  @Column({ type: 'uuid', unique: true })
  claimId: string;

  // Risk Scoring
  @ApiProperty({
    example: 75.5,
    type: 'number',
    description: 'Overall weighted risk score (0-100)',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  riskScore: number;

  @ApiProperty({
    enum: RiskLevel,
    example: RiskLevel.HIGH,
    description: 'Risk level calculated from score',
  })
  @Column({
    type: 'enum',
    enum: RiskLevel,
  })
  riskLevel: RiskLevel;

  // Detection Types (stored as JSON array)
  @ApiProperty({
    type: 'array',
    enum: DetectionType,
    isArray: true,
    example: [DetectionType.DUPLICATE, DetectionType.BILLING_ANOMALY],
    description: 'Multiple detection types can apply',
  })
  @Column({ type: 'json' })
  detectionType: DetectionType[];

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    description: 'When the fraud was detected',
  })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  detectedAt: Date;

  // Detailed Findings (JSON)
  @ApiProperty({
    description: 'Detailed breakdown of each rule findings',
    example: {
      duplicate: { matchCount: 2, duplicateClaimIds: ['id1', 'id2'] },
      billing: { marketAverage: 10000, variance: 50 },
    },
  })
  @Column({ type: 'json' })
  details: Record<string, any>;

  // Individual Rule Scores
  @ApiProperty({
    example: 85.0,
    type: 'number',
    description: 'Duplicate detection score (0-100)',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  duplicateScore: number;

  @ApiProperty({
    example: 70.0,
    type: 'number',
    description: 'Billing anomaly score (0-100)',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  billingScore: number;

  @ApiProperty({
    example: 50.0,
    type: 'number',
    description: 'Provider collusion score (0-100)',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  collusionScore: number;

  @ApiProperty({
    example: 40.0,
    type: 'number',
    description: 'Timeline inconsistency score (0-100)',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  timelineScore: number;

  @ApiProperty({
    example: 100.0,
    type: 'number',
    description: 'Threshold breach score (0-100)',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  thresholdScore: number;

  // Investigation Status
  @ApiProperty({
    enum: FraudAlertStatus,
    default: FraudAlertStatus.PENDING,
    example: FraudAlertStatus.PENDING,
  })
  @Column({
    type: 'enum',
    enum: FraudAlertStatus,
    default: FraudAlertStatus.PENDING,
  })
  status: FraudAlertStatus;

  // Investigation Details
  @ApiPropertyOptional({ type: () => User })
  @ManyToOne(() => User, { eager: true, nullable: true })
  @JoinColumn({ name: 'investigatedById' })
  investigatedBy?: User;

  @Column({ type: 'uuid', nullable: true })
  investigatedById?: string;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  investigatedAt?: Date;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @Column({ type: 'timestamp', nullable: true })
  resolvedAt?: Date;

  @ApiPropertyOptional({ type: 'string', description: 'Investigation notes' })
  @Column({ type: 'text', nullable: true })
  resolution?: string;

  // Flag Status
  @ApiProperty({
    example: true,
    default: false,
    description: 'Whether claim is flagged for review',
  })
  @Column({ default: false })
  isFlagged: boolean;
}
