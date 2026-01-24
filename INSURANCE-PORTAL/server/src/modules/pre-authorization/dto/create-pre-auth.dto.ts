import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsUUID,
  IsNumber,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { UrgencyLevel } from '../entities/pre-authorization.entity';

export class CreatePreAuthDto {
  @ApiProperty({ example: 'John Doe', maxLength: 200 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  patientName: string;

  @ApiProperty({ example: 'PAT-123456', maxLength: 50 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  patientId: string;

  @ApiProperty({ example: 'POL-987654', maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  policyNumber: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsNotEmpty()
  @IsUUID()
  providerId: string;

  @ApiProperty({ example: 'Appendectomy', maxLength: 500 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  procedure: string;

  @ApiPropertyOptional({ example: 'CPT-44950', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  procedureCode?: string;

  @ApiProperty({ example: 'Acute appendicitis', maxLength: 500 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  diagnosis: string;

  @ApiPropertyOptional({ example: 'ICD-K35.80', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  diagnosisCode?: string;

  @ApiProperty({ example: 15000, type: 'number' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  estimatedCost: number;

  @ApiProperty({
    enum: UrgencyLevel,
    default: UrgencyLevel.ROUTINE,
    example: UrgencyLevel.ROUTINE,
  })
  @IsOptional()
  @IsEnum(UrgencyLevel)
  urgencyLevel?: UrgencyLevel = UrgencyLevel.ROUTINE;

  @ApiProperty({ type: 'string' })
  @IsNotEmpty()
  @IsString()
  medicalNecessityJustification: string;
}
