import { Entity, Column, Index } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('analytics_snapshots')
export class AnalyticsSnapshot extends BaseEntity {
  @ApiProperty({
    type: 'string',
    format: 'date',
    example: '2026-01-24',
    description: 'The snapshot date',
  })
  @Column({ type: 'date', unique: true })
  date: Date;

  // Claims Metrics
  @ApiProperty({ example: 1250, description: 'Total number of claims' })
  @Column({ type: 'int', default: 0 })
  totalClaims: number;

  @ApiProperty({ example: 750, description: 'Number of approved claims' })
  @Column({ type: 'int', default: 0 })
  approvedClaims: number;

  @ApiProperty({ example: 200, description: 'Number of rejected claims' })
  @Column({ type: 'int', default: 0 })
  rejectedClaims: number;

  @ApiProperty({ example: 300, description: 'Number of pending claims' })
  @Column({ type: 'int', default: 0 })
  pendingClaims: number;

  // Claim Value Metrics
  @ApiProperty({
    example: 5000000.0,
    type: 'number',
    description: 'Total value of all claims',
  })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalClaimValue: number;

  @ApiProperty({
    example: 3500000.0,
    type: 'number',
    description: 'Total value of approved claims',
  })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  approvedClaimValue: number;

  @ApiProperty({
    example: 1000000.0,
    type: 'number',
    description: 'Total value of rejected claims',
  })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  rejectedClaimValue: number;

  // Processing Metrics
  @ApiProperty({
    example: 48.5,
    type: 'number',
    description: 'Average processing time in hours',
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  averageProcessingTime: number;

  @ApiProperty({
    example: 4000.0,
    type: 'number',
    description: 'Average claim value',
  })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  averageClaimValue: number;

  // Rates
  @ApiProperty({
    example: 60.0,
    type: 'number',
    description: 'Approval rate percentage',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  approvalRate: number;

  @ApiProperty({
    example: 16.0,
    type: 'number',
    description: 'Rejection rate percentage',
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  rejectionRate: number;

  // Fraud Metrics
  @ApiProperty({
    example: 125,
    description: 'Total number of fraud alerts',
  })
  @Column({ type: 'int', default: 0 })
  fraudAlertCount: number;

  @ApiProperty({
    example: 45,
    description: 'Number of high risk fraud alerts',
  })
  @Column({ type: 'int', default: 0 })
  highRiskCount: number;

  @ApiProperty({
    example: 15,
    description: 'Number of critical risk fraud alerts',
  })
  @Column({ type: 'int', default: 0 })
  criticalRiskCount: number;

  // Provider Metrics
  @ApiProperty({
    example: 250,
    description: 'Total number of providers',
  })
  @Column({ type: 'int', default: 0 })
  totalProviders: number;

  @ApiProperty({
    example: 180,
    description: 'Number of active providers (submitted claims)',
  })
  @Column({ type: 'int', default: 0 })
  activeProviders: number;

  // Payment Metrics
  @ApiProperty({
    example: 500,
    description: 'Total number of payments',
  })
  @Column({ type: 'int', default: 0 })
  totalPayments: number;

  @ApiProperty({
    example: 425,
    description: 'Number of completed payments',
  })
  @Column({ type: 'int', default: 0 })
  completedPayments: number;

  @ApiProperty({
    example: 3200000.0,
    type: 'number',
    description: 'Total value of all payments',
  })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalPaymentValue: number;

  // Detailed snapshot data (JSON)
  @ApiPropertyOptional({
    description: 'Additional detailed metrics and breakdowns',
    example: {
      claimsByType: { medical: 500, surgical: 300, pharmacy: 200 },
      claimsByStatus: { pending: 300, approved: 750, rejected: 200 },
      topProviders: [
        { id: 'uuid', name: 'Hospital A', claimCount: 50 },
      ],
      dailyTrends: { submissions: 42, approvals: 25, rejections: 8 },
    },
  })
  @Column({ type: 'json', nullable: true })
  snapshot?: Record<string, any>;
}
