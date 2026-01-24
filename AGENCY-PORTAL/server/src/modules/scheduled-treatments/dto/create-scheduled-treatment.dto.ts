import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ChecklistItem } from '../entities/scheduled-treatment.entity';

export class CreateScheduledTreatmentDto {
  @ApiProperty({ description: 'Proposal UUID' })
  @IsUUID()
  proposalId: string;

  @ApiProperty({ description: 'Patient UUID' })
  @IsUUID()
  patientId: string;

  @ApiProperty({ description: 'Hospital UUID' })
  @IsUUID()
  hospitalId: string;

  @ApiPropertyOptional({ description: 'Coordinator UUID' })
  @IsOptional()
  @IsUUID()
  coordinatorId?: string;

  @ApiProperty({ example: 'Cardiac Surgery' })
  @IsString()
  treatmentType: string;

  @ApiProperty({ example: 'Comprehensive cardiac care with bypass surgery' })
  @IsString()
  treatmentDescription: string;

  @ApiPropertyOptional({ example: 'Dr. John Smith' })
  @IsOptional()
  @IsString()
  doctorName?: string;

  @ApiPropertyOptional({ example: 'Cardiothoracic Surgery' })
  @IsOptional()
  @IsString()
  doctorSpecialization?: string;

  @ApiProperty({ example: '2024-06-15' })
  @IsDateString()
  scheduledDate: string;

  @ApiPropertyOptional({ example: '09:00' })
  @IsOptional()
  @IsString()
  scheduledTime?: string;

  @ApiPropertyOptional({ example: '2024-06-22' })
  @IsOptional()
  @IsDateString()
  expectedDischargeDate?: string;

  @ApiProperty({ example: 23500 })
  @IsNumber()
  @Min(0)
  totalCost: number;

  @ApiPropertyOptional({ example: 5000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number;

  @ApiPropertyOptional({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  checklist?: ChecklistItem[];

  @ApiPropertyOptional({ example: 'A101' })
  @IsOptional()
  @IsString()
  roomNumber?: string;

  @ApiPropertyOptional({ example: 'Private' })
  @IsOptional()
  @IsString()
  wardType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialInstructions?: string;

  @ApiPropertyOptional({ example: ['consent-form.pdf', 'medical-records.pdf'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documents?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  admissionLetterUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalNotes?: string;
}
