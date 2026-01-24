import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProposalDto {
  @ApiProperty({ description: 'Treatment Request UUID' })
  @IsUUID()
  treatmentRequestId: string;

  @ApiProperty({ description: 'Patient UUID' })
  @IsUUID()
  patientId: string;

  @ApiProperty({ description: 'Hospital UUID' })
  @IsUUID()
  hospitalId: string;

  @ApiProperty({ example: 'Cardiac Surgery' })
  @IsString()
  treatmentType: string;

  @ApiProperty({ example: 'Comprehensive cardiac care with bypass surgery' })
  @IsString()
  treatmentDescription: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  treatmentProcedure?: string;

  @ApiPropertyOptional({ example: 'Dr. John Smith' })
  @IsOptional()
  @IsString()
  doctorName?: string;

  @ApiPropertyOptional({ example: 'Cardiothoracic Surgery' })
  @IsOptional()
  @IsString()
  doctorSpecialization?: string;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  doctorExperience?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  doctorQualifications?: string;

  @ApiProperty({ example: 15000 })
  @IsNumber()
  @Min(0)
  treatmentCost: number;

  @ApiPropertyOptional({ example: 5000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  hospitalStayCost?: number;

  @ApiPropertyOptional({ example: 2000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  medicationCost?: number;

  @ApiPropertyOptional({ example: 1000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  testsCost?: number;

  @ApiPropertyOptional({ example: 500 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  otherCosts?: number;

  @ApiProperty({ example: 23500 })
  @IsNumber()
  @Min(0)
  totalCost: number;

  @ApiPropertyOptional({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 7, description: 'Duration in days' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  estimatedDuration?: number;

  @ApiPropertyOptional({ example: 5, description: 'Hospital stay in days' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  hospitalStayDays?: number;

  @ApiPropertyOptional({ example: 14, description: 'Recovery time in days' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  recoveryDays?: number;

  @ApiPropertyOptional({ example: '2024-06-01' })
  @IsOptional()
  @IsDateString()
  availableFrom?: string;

  @ApiPropertyOptional({ example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  availableUntil?: string;

  @ApiPropertyOptional({
    example: ['Pre-operative consultations', '24/7 nursing care', 'Private room'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  inclusions?: string[];

  @ApiPropertyOptional({
    example: ['Airfare', 'Personal medications', 'Travel insurance'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  exclusions?: string[];

  @ApiPropertyOptional({
    example: ['ECG', 'Blood tests', 'Chest X-ray'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredTests?: string[];

  @ApiPropertyOptional({ example: 95.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  successRate?: number;

  @ApiPropertyOptional({ example: 150 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  annualProcedureCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentTerms?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cancellationPolicy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  followUpCare?: string;

  @ApiPropertyOptional({ example: ['proposal.pdf', 'brochure.pdf'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  proposalDocumentUrl?: string;

  @ApiPropertyOptional({ example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalNotes?: string;
}
