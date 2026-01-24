import { IsOptional, IsString, IsUUID, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ComplianceType, ComplianceStatus } from '../entities/compliance-check.entity';
import { Type } from 'class-transformer';

export class QueryComplianceCheckDto {
  @ApiPropertyOptional({ enum: ComplianceType })
  @IsOptional()
  @IsEnum(ComplianceType)
  checkType?: ComplianceType;

  @ApiPropertyOptional({ example: 'claim' })
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  entityId?: string;

  @ApiPropertyOptional({ enum: ComplianceStatus })
  @IsOptional()
  @IsEnum(ComplianceStatus)
  status?: ComplianceStatus;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}
