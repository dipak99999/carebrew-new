import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsObject,
  IsArray,
  IsEmail,
  IsNumber,
  IsBoolean,
  ValidateNested,
  MaxLength,
  Min,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CaseType, CaseUrgency, PatientInfo, ConsentInfo } from '../entities/patient-case.entity';

class PatientInfoDto implements PatientInfo {
  @ApiProperty()
  @IsString()
  patientId: string;

  @ApiProperty()
  @IsString()
  patientName: string;

  @ApiProperty()
  @IsEmail()
  patientEmail: string;

  @ApiProperty()
  @IsString()
  patientPhone: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  patientAge: number;

  @ApiProperty()
  @IsString()
  patientGender: string;

  @ApiProperty()
  @IsString()
  patientCountry: string;
}

class ConsentInfoDto implements ConsentInfo {
  @ApiProperty()
  @IsBoolean()
  consentGiven: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  consentDate?: Date;

  @ApiProperty()
  @IsString()
  consentType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consentDocumentUrl?: string;
}

export class CreateCaseDto {
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: CaseType, default: CaseType.CONSULTATION })
  @IsOptional()
  @IsEnum(CaseType)
  caseType?: CaseType;

  @ApiPropertyOptional({ enum: CaseUrgency, default: CaseUrgency.MEDIUM })
  @IsOptional()
  @IsEnum(CaseUrgency)
  urgency?: CaseUrgency;

  @ApiProperty({ type: PatientInfoDto })
  @IsObject()
  @ValidateNested()
  @Type(() => PatientInfoDto)
  patientInfo: PatientInfoDto;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  chiefComplaint?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  symptomsDescription?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  symptoms?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  vitalSigns?: any;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  currentMedications?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medicalHistory?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  additionalNotes?: string;

  @ApiPropertyOptional({ type: ConsentInfoDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ConsentInfoDto)
  consentInfo?: ConsentInfoDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  consentReceived?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  sharingPermissions?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  preferredConsultationDate?: Date;

  @ApiPropertyOptional({ maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  preferredConsultationTime?: string;

  @ApiPropertyOptional({ maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  consultationMethod?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isUrgent?: boolean;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: any;
}
