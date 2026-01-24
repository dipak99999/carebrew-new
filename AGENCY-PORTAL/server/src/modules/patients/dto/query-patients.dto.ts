import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { JourneyStatus } from '../../../common/enums/journey-status.enum';
import { PatientStatus } from '../entities/patient.entity';

export class QueryPatientsDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: JourneyStatus })
  @IsOptional()
  @IsEnum(JourneyStatus)
  journeyStatus?: JourneyStatus;

  @ApiPropertyOptional({ enum: PatientStatus })
  @IsOptional()
  @IsEnum(PatientStatus)
  status?: PatientStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  coordinatorId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  treatmentType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  country?: string;
}
