import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUUID,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { RecordType, Severity } from '../entities/medical-history.entity';

export class CreateMedicalHistoryDto {
  @ApiProperty({
    description: 'ID of the patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({
    description: 'Type of medical record',
    enum: RecordType,
    example: RecordType.DIAGNOSIS,
  })
  @IsEnum(RecordType)
  @IsNotEmpty()
  recordType: RecordType;

  @ApiProperty({
    description: 'Title of the medical record',
    example: 'Type 2 Diabetes Mellitus',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the medical record',
    example: 'Patient diagnosed with Type 2 Diabetes, managed with oral hypoglycemic agents',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'ICD-10 diagnosis code',
    example: 'E11.9',
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  diagnosisCode?: string;

  @ApiPropertyOptional({
    description: 'Severity level of the condition',
    enum: Severity,
    example: Severity.MODERATE,
  })
  @IsEnum(Severity)
  @IsOptional()
  severity?: Severity;

  @ApiProperty({
    description: 'Date when the record was recorded',
    example: '2024-01-15',
  })
  @IsDateString()
  @IsNotEmpty()
  recordedDate: string;

  @ApiPropertyOptional({
    description: 'ID of the associated treatment',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  @IsOptional()
  treatmentId?: string;

  @ApiPropertyOptional({
    description: 'ID of the doctor who recorded this',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  @IsUUID()
  @IsOptional()
  doctorId?: string;

  @ApiPropertyOptional({
    description: 'Clinical notes',
  })
  @IsString()
  @IsOptional()
  clinicalNotes?: string;

  @ApiPropertyOptional({
    description: 'CPT procedure code',
    example: '99213',
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  procedureCode?: string;

  @ApiPropertyOptional({
    description: 'Date when the condition started',
    example: '2024-01-10',
  })
  @IsDateString()
  @IsOptional()
  onsetDate?: string;
}
