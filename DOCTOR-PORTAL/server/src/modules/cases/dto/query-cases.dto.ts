import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsEnum,
  IsString,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CaseStatus, CaseUrgency, CaseType } from '../entities/patient-case.entity';

export class QueryCasesDto {
  @ApiPropertyOptional({ enum: CaseStatus })
  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @ApiPropertyOptional({ enum: CaseUrgency })
  @IsOptional()
  @IsEnum(CaseUrgency)
  urgency?: CaseUrgency;

  @ApiPropertyOptional({ enum: CaseType })
  @IsOptional()
  @IsEnum(CaseType)
  caseType?: CaseType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by assigned doctor' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  mycasos?: boolean;

  @ApiPropertyOptional({ description: 'Filter urgent cases' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isUrgent?: boolean;

  @ApiPropertyOptional({ description: 'Filter cases requiring follow-up' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  requiresFollowUp?: boolean;

  @ApiPropertyOptional({ description: 'Filter by consent status' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  consentReceived?: boolean;

  @ApiPropertyOptional({ description: 'Filter by payment status' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isPaid?: boolean;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ default: 'createdAt', enum: ['createdAt', 'updatedAt', 'urgency', 'status'] })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ default: 'DESC', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
