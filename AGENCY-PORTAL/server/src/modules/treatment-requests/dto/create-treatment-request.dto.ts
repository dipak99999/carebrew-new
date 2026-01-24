import {
  IsUUID,
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsNumber,
  IsArray,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TreatmentUrgency } from '../entities/treatment-request.entity';

export class CreateTreatmentRequestDto {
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

  @ApiProperty({ example: 'Coronary artery disease' })
  @IsString()
  medicalCondition: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  symptoms?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  currentTreatment?: string;

  @ApiPropertyOptional({ example: ['doc1.pdf', 'doc2.pdf'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medicalDocuments?: string[];

  @ApiPropertyOptional({ example: '2024-06-01' })
  @IsOptional()
  @IsDateString()
  preferredStartDate?: string;

  @ApiProperty({ enum: TreatmentUrgency })
  @IsEnum(TreatmentUrgency)
  urgency: TreatmentUrgency;

  @ApiPropertyOptional({ example: 10000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  budgetMin?: number;

  @ApiPropertyOptional({ example: 25000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  budgetMax?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialRequirements?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  questions?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalNotes?: string;
}
