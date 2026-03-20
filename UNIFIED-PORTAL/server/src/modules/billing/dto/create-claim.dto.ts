import {
  IsString,
  IsUUID,
  IsNumber,
  IsArray,
  IsOptional,
  IsEnum,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClaimType } from '../entities/insurance-claim.entity';

export class CreateClaimDto {
  @ApiProperty({ example: 'uuid' })
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional({ example: 'uuid' })
  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @ApiPropertyOptional({ example: 'uuid' })
  @IsOptional()
  @IsUUID()
  treatmentId?: string;

  @ApiProperty({ example: 'BlueCross BlueShield' })
  @IsString()
  insuranceProvider: string;

  @ApiProperty({ example: 'POL-123456789' })
  @IsString()
  policyNumber: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  policyHolderName: string;

  @ApiPropertyOptional({ example: 'Self' })
  @IsOptional()
  @IsString()
  policyHolderRelation?: string;

  @ApiPropertyOptional({ example: 'GRP-ABC123' })
  @IsOptional()
  @IsString()
  groupNumber?: string;

  @ApiProperty({ enum: ClaimType, example: ClaimType.OUTPATIENT })
  @IsEnum(ClaimType)
  claimType: ClaimType;

  @ApiPropertyOptional({
    example: ['M54.5', 'M25.561'],
    description: 'ICD-10 diagnosis codes',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  diagnosisCodes?: string[];

  @ApiPropertyOptional({
    example: ['99213', '99214'],
    description: 'CPT procedure codes',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  procedureCodes?: string[];

  @ApiProperty({ example: 1500.0 })
  @IsNumber()
  @Min(0)
  claimedAmount: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 'Pre-authorized by insurance' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 'Patient requested expedited processing' })
  @IsOptional()
  @IsString()
  internalNotes?: string;
}
