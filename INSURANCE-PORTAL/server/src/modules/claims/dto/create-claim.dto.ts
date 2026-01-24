import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsDateString,
  IsNumber,
  IsEnum,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClaimType, ClaimPriority } from '../entities/claim.entity';

export class CreateClaimDto {
  // Patient Information
  @ApiProperty({ example: 'John Doe', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  patientName: string;

  @ApiProperty({ example: 'PAT-123456', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  patientId: string;

  @ApiProperty({ example: '1990-01-01', description: 'Date of birth' })
  @IsDateString()
  @IsNotEmpty()
  patientDob: string;

  @ApiPropertyOptional({ example: 'United States', maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  patientNationality?: string;

  @ApiProperty({ example: 'POL-987654', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  policyNumber: string;

  @ApiPropertyOptional({ example: 'Premium Health', maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  policyType?: string;

  @ApiPropertyOptional({ example: 100000 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  coverageLimit?: number;

  // Provider Information
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  providerId: string;

  // Treatment Information
  @ApiProperty({ enum: ClaimType, example: ClaimType.MEDICAL })
  @IsEnum(ClaimType)
  @IsNotEmpty()
  claimType: ClaimType;

  @ApiProperty({ example: 'Appendectomy', maxLength: 500 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  procedure: string;

  @ApiPropertyOptional({ example: 'CPT-44950', maxLength: 50 })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  procedureCode?: string;

  @ApiProperty({ example: 'Acute appendicitis', maxLength: 500 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  diagnosis: string;

  @ApiPropertyOptional({ example: 'ICD-K35.80', maxLength: 50 })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  diagnosisCode?: string;

  @ApiProperty({ example: '2024-01-15', description: 'Treatment date' })
  @IsDateString()
  @IsNotEmpty()
  treatmentDate: string;

  @ApiPropertyOptional({ example: '2024-01-18', description: 'Discharge date' })
  @IsDateString()
  @IsOptional()
  dischargeDate?: string;

  @ApiPropertyOptional({ example: 3 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  lengthOfStay?: number;

  // Financial Information
  @ApiProperty({ example: 15000 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  claimedAmount: number;

  @ApiPropertyOptional({ example: 'USD', default: 'USD', maxLength: 3 })
  @IsString()
  @IsOptional()
  @MaxLength(3)
  currency?: string;

  // Priority
  @ApiPropertyOptional({
    enum: ClaimPriority,
    default: ClaimPriority.MEDIUM,
    example: ClaimPriority.MEDIUM,
  })
  @IsEnum(ClaimPriority)
  @IsOptional()
  priority?: ClaimPriority;

  // Pre-Authorization
  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsOptional()
  preAuthorizationId?: string;
}
