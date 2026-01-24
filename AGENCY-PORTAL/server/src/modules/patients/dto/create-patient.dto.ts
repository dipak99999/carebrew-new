import {
  IsEmail,
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsArray,
  IsNumber,
  IsBoolean,
  IsUUID,
  MinLength,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  PatientGender,
  BloodType,
  EmergencyRelation,
  ReturnFlexibility,
  AccommodationType,
  PatientSource,
} from '../entities/patient.entity';

export class CreatePatientDto {
  // Personal Information (Tab 1)
  @ApiProperty({ example: 'John' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  lastName: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '1990-01-15' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: PatientGender })
  @IsOptional()
  @IsEnum(PatientGender)
  gender?: PatientGender;

  @ApiPropertyOptional({ example: 'American' })
  @IsOptional()
  @IsString()
  nationality?: string;

  @ApiPropertyOptional({ example: 'AB1234567' })
  @IsOptional()
  @IsString()
  passportNumber?: string;

  @ApiPropertyOptional({ example: '2030-01-15' })
  @IsOptional()
  @IsDateString()
  passportExpiry?: string;

  // Address
  @ApiPropertyOptional({ example: '123 Main St' })
  @IsOptional()
  @IsString()
  addressStreet?: string;

  @ApiPropertyOptional({ example: 'New York' })
  @IsOptional()
  @IsString()
  addressCity?: string;

  @ApiPropertyOptional({ example: 'NY' })
  @IsOptional()
  @IsString()
  addressState?: string;

  @ApiPropertyOptional({ example: 'United States' })
  @IsOptional()
  @IsString()
  addressCountry?: string;

  @ApiPropertyOptional({ example: '10001' })
  @IsOptional()
  @IsString()
  addressZip?: string;

  // Medical Information (Tab 2)
  @ApiPropertyOptional({ enum: BloodType })
  @IsOptional()
  @IsEnum(BloodType)
  bloodType?: BloodType;

  @ApiPropertyOptional({ example: 175 })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({ example: 70 })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ example: ['Penicillin', 'Peanuts'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({ example: ['Diabetes', 'Hypertension'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  chronicConditions?: string[];

  @ApiPropertyOptional({ example: ['Metformin 500mg'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  currentMedications?: string[];

  @ApiPropertyOptional({ example: ['Appendectomy 2015'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  pastSurgeries?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  familyMedicalHistory?: string;

  @ApiPropertyOptional({ example: 'Chronic knee pain' })
  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  medicalHistory?: string;

  @ApiPropertyOptional({ example: 'Orthopedic Surgery' })
  @IsOptional()
  @IsString()
  preferredTreatmentType?: string;

  // Travel Preferences (Tab 3)
  @ApiPropertyOptional({ example: ['India', 'Thailand', 'Turkey'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredDestinations?: string[];

  @ApiPropertyOptional({ example: 10000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  travelBudgetMin?: number;

  @ApiPropertyOptional({ example: 25000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  travelBudgetMax?: number;

  @ApiPropertyOptional({ example: 'New York' })
  @IsOptional()
  @IsString()
  preferredDepartureCity?: string;

  @ApiPropertyOptional({ example: '2024-06-01' })
  @IsOptional()
  @IsDateString()
  preferredDepartureDate?: string;

  @ApiPropertyOptional({ enum: ReturnFlexibility })
  @IsOptional()
  @IsEnum(ReturnFlexibility)
  returnDateFlexibility?: ReturnFlexibility;

  @ApiPropertyOptional({ enum: AccommodationType })
  @IsOptional()
  @IsEnum(AccommodationType)
  accommodationType?: AccommodationType;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  companionCount?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  requiresCompanion?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialRequirements?: string;

  @ApiPropertyOptional({ example: 'June' })
  @IsOptional()
  @IsString()
  preferredTravelMonth?: string;

  // Emergency Contact (Tab 4)
  @ApiPropertyOptional({ example: 'Jane Doe' })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @ApiPropertyOptional({ enum: EmergencyRelation })
  @IsOptional()
  @IsEnum(EmergencyRelation)
  emergencyContactRelation?: EmergencyRelation;

  @ApiPropertyOptional({ example: 'jane.doe@example.com' })
  @IsOptional()
  @IsEmail()
  emergencyContactEmail?: string;

  // Source tracking
  @ApiPropertyOptional({ enum: PatientSource })
  @IsOptional()
  @IsEnum(PatientSource)
  source?: PatientSource;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceDetails?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  referralCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalNotes?: string;

  @ApiPropertyOptional({ example: ['VIP', 'Urgent'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  // Coordinator assignments
  @ApiPropertyOptional({ description: 'Patient coordinator UUID' })
  @IsOptional()
  @IsUUID()
  assignedCoordinatorId?: string;

  @ApiPropertyOptional({ description: 'Travel coordinator UUID' })
  @IsOptional()
  @IsUUID()
  assignedTravelCoordinatorId?: string;
}
