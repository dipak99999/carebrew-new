import { IsOptional, IsString, IsEnum, IsNumber, IsArray, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { HospitalStatus } from '../entities/hospital.entity';
import { ProcedureCategory } from '../entities/hospital-specialty.entity';

export class QueryHospitalsDto {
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

  @ApiPropertyOptional({ description: 'Search by hospital name' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'India' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'New Delhi' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ enum: ProcedureCategory })
  @IsOptional()
  @IsEnum(ProcedureCategory)
  specialty?: ProcedureCategory;

  @ApiPropertyOptional({ enum: HospitalStatus })
  @IsOptional()
  @IsEnum(HospitalStatus)
  status?: HospitalStatus;

  @ApiPropertyOptional({ example: ['JCI', 'ISO'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  accreditations?: string[];

  @ApiPropertyOptional({ example: 4.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minRating?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  hasInternationalPatientDepartment?: boolean;
}
