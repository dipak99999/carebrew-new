import { IsOptional, IsEnum, IsDateString, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { RiskLevel, FraudAlertStatus } from '../entities/fraud-alert.entity';

export class FilterFraudAlertsDto {
  @ApiPropertyOptional({
    enum: RiskLevel,
    description: 'Filter by risk level',
    example: RiskLevel.HIGH,
  })
  @IsOptional()
  @IsEnum(RiskLevel)
  riskLevel?: RiskLevel;

  @ApiPropertyOptional({
    enum: FraudAlertStatus,
    description: 'Filter by alert status',
    example: FraudAlertStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(FraudAlertStatus)
  status?: FraudAlertStatus;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'Filter alerts detected from this date',
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'Filter alerts detected until this date',
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({
    type: Number,
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    type: Number,
    description: 'Number of items per page',
    example: 20,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}
