import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsPhoneNumber,
  IsDateString,
  IsEnum,
  IsOptional,
  IsObject,
  ValidateNested,
  IsArray,
  IsNumber,
  IsBoolean,
  MinLength,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, BloodGroup, PatientPriority } from '../entities/patient.entity';

class AddressDto {
  @ApiProperty({ example: '123 Main Street' })
  @IsString()
  street: string;

  @ApiProperty({ example: 'New York' })
  @IsString()
  city: string;

  @ApiProperty({ example: 'NY' })
  @IsString()
  state: string;

  @ApiProperty({ example: 'USA' })
  @IsString()
  country: string;

  @ApiProperty({ example: '10001' })
  @IsString()
  postalCode: string;
}

class AllergyDto {
  @ApiProperty({ example: 'Penicillin' })
  @IsString()
  allergen: string;

  @ApiProperty({ example: 'Rash and itching' })
  @IsString()
  reaction: string;

  @ApiProperty({ example: 'moderate', enum: ['mild', 'moderate', 'severe'] })
  @IsString()
  severity: string;
}

class MedicationDto {
  @ApiProperty({ example: 'Aspirin' })
  @IsString()
  name: string;

  @ApiProperty({ example: '100mg' })
  @IsString()
  dosage: string;

  @ApiProperty({ example: 'Once daily' })
  @IsString()
  frequency: string;
}

class SurgeryDto {
  @ApiProperty({ example: 'Appendectomy' })
  @IsString()
  procedure: string;

  @ApiProperty({ example: '2020-05-15' })
  @IsString()
  date: string;

  @ApiPropertyOptional({ example: 'City Hospital' })
  @IsOptional()
  @IsString()
  hospital?: string;
}

export class CreatePatientDto {
  @ApiProperty({
    description: 'Patient first name',
    example: 'John',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  firstName: string;

  @ApiProperty({
    description: 'Patient last name',
    example: 'Doe',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  lastName: string;

  @ApiProperty({
    description: 'Patient email address',
    example: 'john.doe@example.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Patient phone number',
    example: '+1234567890'
  })
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  phone: string;

  @ApiPropertyOptional({
    description: 'Alternate phone number',
    example: '+1987654321'
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  alternatePhone?: string;

  @ApiProperty({
    description: 'Date of birth',
    example: '1990-01-15'
  })
  @IsDateString()
  dateOfBirth: Date;

  @ApiProperty({
    description: 'Patient gender',
    enum: Gender,
    example: Gender.MALE
  })
  @IsEnum(Gender)
  gender: Gender;

  @ApiPropertyOptional({
    description: 'Blood group',
    enum: BloodGroup,
    example: BloodGroup.O_POSITIVE
  })
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @ApiPropertyOptional({
    description: 'Nationality',
    example: 'American'
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nationality?: string;

  @ApiPropertyOptional({
    description: 'Passport number',
    example: 'P12345678'
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  passportNumber?: string;

  @ApiPropertyOptional({
    description: 'National ID',
    example: 'N123456789'
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  nationalId?: string;

  @ApiPropertyOptional({
    description: 'Patient address',
    type: AddressDto
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;

  @ApiPropertyOptional({
    description: 'Emergency contact name',
    example: 'Jane Doe'
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  emergencyContactName?: string;

  @ApiPropertyOptional({
    description: 'Emergency contact phone',
    example: '+1234567890'
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  emergencyContactPhone?: string;

  @ApiPropertyOptional({
    description: 'Emergency contact relation',
    example: 'Spouse'
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  emergencyContactRelation?: string;

  @ApiPropertyOptional({
    description: 'Known allergies',
    type: [AllergyDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AllergyDto)
  allergies?: AllergyDto[];

  @ApiPropertyOptional({
    description: 'Chronic conditions',
    example: ['Diabetes', 'Hypertension']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  chronicConditions?: string[];

  @ApiPropertyOptional({
    description: 'Current medications',
    type: [MedicationDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MedicationDto)
  currentMedications?: MedicationDto[];

  @ApiPropertyOptional({
    description: 'Past surgeries',
    type: [SurgeryDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SurgeryDto)
  pastSurgeries?: SurgeryDto[];

  @ApiPropertyOptional({
    description: 'Family medical history',
    example: 'Father had heart disease'
  })
  @IsOptional()
  @IsString()
  familyHistory?: string;

  @ApiPropertyOptional({
    description: 'Height in cm',
    example: 175.5,
    minimum: 50,
    maximum: 300
  })
  @IsOptional()
  @IsNumber()
  @Min(50)
  @Max(300)
  height?: number;

  @ApiPropertyOptional({
    description: 'Weight in kg',
    example: 70.5,
    minimum: 2,
    maximum: 500
  })
  @IsOptional()
  @IsNumber()
  @Min(2)
  @Max(500)
  weight?: number;

  @ApiPropertyOptional({
    description: 'Patient source',
    example: 'referral',
    enum: ['referral', 'walk-in', 'online', 'emergency']
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  source?: string;

  @ApiPropertyOptional({
    description: 'Acquisition channel',
    example: 'website',
    enum: ['website', 'mobile-app', 'phone', 'in-person']
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  channel?: string;

  @ApiPropertyOptional({
    description: 'Priority level',
    enum: PatientPriority,
    example: PatientPriority.MEDIUM
  })
  @IsOptional()
  @IsEnum(PatientPriority)
  priority?: PatientPriority;

  @ApiPropertyOptional({
    description: 'Preferred language',
    example: 'en',
    default: 'en'
  })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  preferredLanguage?: string;

  @ApiPropertyOptional({
    description: 'Enable email notifications',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @ApiPropertyOptional({
    description: 'Enable SMS notifications',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  smsNotifications?: boolean;

  @ApiPropertyOptional({
    description: 'Internal notes (staff only)',
    example: 'Patient prefers morning appointments'
  })
  @IsOptional()
  @IsString()
  internalNotes?: string;

  @ApiPropertyOptional({
    description: 'Patient notes',
    example: 'I have difficulty walking long distances'
  })
  @IsOptional()
  @IsString()
  patientNotes?: string;

  @ApiPropertyOptional({
    description: 'Is VIP patient',
    example: false,
    default: false
  })
  @IsOptional()
  @IsBoolean()
  isVip?: boolean;
}
