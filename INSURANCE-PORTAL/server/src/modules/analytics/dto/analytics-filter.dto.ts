import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsDateString } from 'class-validator';

export enum GroupByPeriod {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
}

export enum MetricType {
  CLAIMS = 'claims',
  FRAUD = 'fraud',
  PAYMENTS = 'payments',
  PROVIDERS = 'providers',
  FINANCIAL = 'financial',
}

export class AnalyticsFilterDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'date',
    example: '2026-01-01',
    description: 'Start date for the analytics period',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'date',
    example: '2026-01-31',
    description: 'End date for the analytics period (defaults to today)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    enum: GroupByPeriod,
    example: GroupByPeriod.DAY,
    description: 'Period to group data by',
  })
  @IsOptional()
  @IsEnum(GroupByPeriod)
  groupBy?: GroupByPeriod;

  @ApiPropertyOptional({
    enum: MetricType,
    example: MetricType.CLAIMS,
    description: 'Type of metric to retrieve',
  })
  @IsOptional()
  @IsEnum(MetricType)
  metricType?: MetricType;
}
