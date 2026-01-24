import {
  IsString,
  IsOptional,
  IsEmail,
  IsArray,
  IsInt,
  IsDate,
  IsEnum,
  Min,
  Max,
  MaxLength,
  MinLength,
  IsBoolean,
  ValidateNested,
  IsNumber,
  IsUrl,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  DoctorAddress,
  Education,
  Experience,
  ConsultationType,
} from '../entities/doctor.entity';

export class UpdateDoctorDto {
  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  lastName?: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: '1985-05-15' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateOfBirth?: Date;

  @ApiPropertyOptional({ example: 'male', enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ example: 'American' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nationality?: string;

  @ApiPropertyOptional({
    example: [
      {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        country: 'USA',
        zipCode: '10001',
        type: 'clinic',
        isDefault: true,
      },
    ],
  })
  @IsOptional()
  @IsArray()
  addresses?: DoctorAddress[];

  @ApiPropertyOptional({ example: 'Cardiology' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  specialization?: string;

  @ApiPropertyOptional({ example: ['Interventional Cardiology', 'Electrophysiology'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  subSpecializations?: string[];

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(70)
  yearsOfExperience?: number;

  @ApiPropertyOptional({
    example: [
      {
        degree: 'MD',
        institution: 'Harvard Medical School',
        yearCompleted: 2010,
        country: 'USA',
      },
    ],
  })
  @IsOptional()
  @IsArray()
  education?: Education[];

  @ApiPropertyOptional({
    example: [
      {
        title: 'Senior Cardiologist',
        organization: 'General Hospital',
        startDate: '2015-01-01',
        isCurrent: true,
        description: 'Leading cardiology department',
      },
    ],
  })
  @IsOptional()
  @IsArray()
  experience?: Experience[];

  @ApiPropertyOptional({ example: ['English', 'Spanish', 'French'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languages?: string[];

  @ApiPropertyOptional({ example: ['Board Certified in Cardiology', 'ACLS Certified'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];

  @ApiPropertyOptional({ example: ['Best Doctor Award 2022', 'Excellence in Patient Care'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  awards?: string[];

  @ApiPropertyOptional({ example: 'General Hospital New York' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  currentHospital?: string;

  @ApiPropertyOptional({ example: 'Heart Care Clinic' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  clinicName?: string;

  @ApiPropertyOptional({ example: '456 Medical Plaza, New York, NY 10002' })
  @IsOptional()
  @IsString()
  clinicAddress?: string;

  @ApiPropertyOptional({
    example: 'Experienced cardiologist specializing in interventional procedures with over 15 years of practice.',
  })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: 'all', enum: ConsultationType })
  @IsOptional()
  @IsEnum(ConsultationType)
  consultationType?: ConsultationType;

  @ApiPropertyOptional({ example: 150.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  consultationFee?: number;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(15)
  @Max(120)
  consultationDuration?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  acceptsNewPatients?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  acceptsEmergency?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  acceptsInsurance?: boolean;

  @ApiPropertyOptional({ example: ['Blue Cross', 'Aetna', 'Cigna'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  insuranceProviders?: string[];

  @ApiPropertyOptional({ example: 'en' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  preferredLanguage?: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({ example: 'https://linkedin.com/in/johndoe' })
  @IsOptional()
  @IsUrl()
  @MaxLength(255)
  linkedInUrl?: string;

  @ApiPropertyOptional({ example: 'https://drjohndoe.com' })
  @IsOptional()
  @IsUrl()
  @MaxLength(255)
  websiteUrl?: string;

  @ApiPropertyOptional({
    example: {
      twitter: 'https://twitter.com/drjohndoe',
      facebook: 'https://facebook.com/drjohndoe',
    },
  })
  @IsOptional()
  socialMediaLinks?: any;
}
