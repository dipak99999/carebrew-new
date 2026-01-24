import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsNotEmpty,
  IsNumber,
  IsArray,
  ValidateNested,
  IsOptional,
  IsDateString,
  Min,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

class CostBreakdownItemDto {
  @ApiProperty({ description: 'Item name' })
  @IsString()
  @IsNotEmpty()
  item: string;

  @ApiPropertyOptional({ description: 'Item description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Item amount' })
  @IsNumber()
  @Min(0)
  amount: number;
}

class PretreatmentRequirementDto {
  @ApiProperty({ description: 'Requirement description' })
  @IsString()
  @IsNotEmpty()
  requirement: string;

  @ApiPropertyOptional({ description: 'Additional description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Whether the requirement is mandatory' })
  @IsBoolean()
  isMandatory: boolean;
}

class AttachedDocumentDto {
  @ApiProperty({ description: 'Document name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Document URL' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ description: 'Document type' })
  @IsString()
  @IsNotEmpty()
  type: string;
}

export class CreateProposalDto {
  @ApiProperty({ description: 'Patient ID', example: 'uuid' })
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({ description: 'Doctor ID', example: 'uuid' })
  @IsUUID()
  @IsNotEmpty()
  doctorId: string;

  @ApiProperty({ description: 'Proposal title', example: 'Cardiac Surgery Treatment Plan' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Procedure name', example: 'Coronary Artery Bypass Grafting' })
  @IsString()
  @IsNotEmpty()
  procedure: string;

  @ApiProperty({ description: 'Diagnosis', example: 'Coronary artery disease with triple vessel involvement' })
  @IsString()
  @IsNotEmpty()
  diagnosis: string;

  @ApiProperty({ description: 'Detailed treatment description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ description: 'Medical necessity justification' })
  @IsString()
  @IsOptional()
  medicalNecessity?: string;

  @ApiProperty({ description: 'Estimated total cost', example: 50000 })
  @IsNumber()
  @Min(0)
  estimatedCost: number;

  @ApiPropertyOptional({ description: 'Currency code', example: 'USD', default: 'USD' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional({
    description: 'Cost breakdown',
    type: [CostBreakdownItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CostBreakdownItemDto)
  @IsOptional()
  costBreakdown?: CostBreakdownItemDto[];

  @ApiPropertyOptional({ description: 'Estimated duration in days', example: 7 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  estimatedDuration?: number;

  @ApiPropertyOptional({ description: 'Proposed start date', example: '2026-02-01' })
  @IsDateString()
  @IsOptional()
  proposedStartDate?: string;

  @ApiPropertyOptional({ description: 'Proposed end date', example: '2026-02-08' })
  @IsDateString()
  @IsOptional()
  proposedEndDate?: string;

  @ApiPropertyOptional({ description: 'Hospital stay days', example: 5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  hospitalStayDays?: number;

  @ApiPropertyOptional({ description: 'Recovery period days', example: 30 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  recoveryPeriodDays?: number;

  @ApiPropertyOptional({ description: 'Valid until date', example: '2026-03-01' })
  @IsDateString()
  @IsOptional()
  validUntil?: string;

  @ApiPropertyOptional({
    description: 'Pre-treatment requirements',
    type: [PretreatmentRequirementDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PretreatmentRequirementDto)
  @IsOptional()
  pretreatmentRequirements?: PretreatmentRequirementDto[];

  @ApiPropertyOptional({
    description: 'Inclusions list',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  inclusions?: string[];

  @ApiPropertyOptional({
    description: 'Exclusions list',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  exclusions?: string[];

  @ApiPropertyOptional({
    description: 'Attached documents',
    type: [AttachedDocumentDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachedDocumentDto)
  @IsOptional()
  attachedDocuments?: AttachedDocumentDto[];

  @ApiPropertyOptional({ description: 'Whether proposal is negotiable', default: false })
  @IsBoolean()
  @IsOptional()
  isNegotiable?: boolean;

  @ApiPropertyOptional({ description: 'Terms and conditions' })
  @IsString()
  @IsOptional()
  termsAndConditions?: string;

  @ApiPropertyOptional({ description: 'Cancellation policy' })
  @IsString()
  @IsOptional()
  cancellationPolicy?: string;

  @ApiPropertyOptional({ description: 'Refund policy' })
  @IsString()
  @IsOptional()
  refundPolicy?: string;

  @ApiPropertyOptional({ description: 'Internal notes (not visible to patient)' })
  @IsString()
  @IsOptional()
  internalNotes?: string;
}
