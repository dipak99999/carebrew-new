import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsNumber,
  IsPositive,
  IsArray,
  IsOptional,
  IsDateString,
  IsObject,
  Min,
  Max,
  MaxLength,
  MinLength,
  IsEnum,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DoctorStatus } from '../entities/doctor.entity';

class CertificationDto {
  @ApiProperty({ description: 'Certificate name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Issuing organization' })
  @IsString()
  @IsNotEmpty()
  issuingBody: string;

  @ApiProperty({ description: 'Year obtained' })
  @IsNumber()
  @Min(1950)
  @Max(new Date().getFullYear())
  year: number;
}

class BoardCertificationDto {
  @ApiProperty({ description: 'Board name' })
  @IsString()
  @IsNotEmpty()
  board: string;

  @ApiProperty({ description: 'Certification name' })
  @IsString()
  @IsNotEmpty()
  certification: string;

  @ApiProperty({ description: 'Year obtained' })
  @IsNumber()
  @Min(1950)
  @Max(new Date().getFullYear())
  year: number;

  @ApiPropertyOptional({ description: 'Expiry date if applicable' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

class TimeSlotDto {
  @ApiProperty({ description: 'Start time (HH:mm format)', example: '09:00' })
  @IsString()
  @IsNotEmpty()
  start: string;

  @ApiProperty({ description: 'End time (HH:mm format)', example: '17:00' })
  @IsString()
  @IsNotEmpty()
  end: string;
}

class AwardDto {
  @ApiProperty({ description: 'Award title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Year received' })
  @IsNumber()
  @Min(1950)
  @Max(new Date().getFullYear())
  year: number;

  @ApiProperty({ description: 'Awarding organization' })
  @IsString()
  @IsNotEmpty()
  organization: string;
}

class PublicationDto {
  @ApiProperty({ description: 'Publication title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Journal name' })
  @IsString()
  @IsNotEmpty()
  journal: string;

  @ApiProperty({ description: 'Publication year' })
  @IsNumber()
  @Min(1950)
  @Max(new Date().getFullYear())
  year: number;

  @ApiPropertyOptional({ description: 'Publication URL' })
  @IsOptional()
  @IsString()
  url?: string;
}

export class CreateDoctorDto {
  @ApiProperty({ description: 'User ID to link doctor profile' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'Hospital ID' })
  @IsUUID()
  @IsNotEmpty()
  hospitalId: string;

  @ApiProperty({ description: 'Primary specialization', example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  specialization: string;

  @ApiPropertyOptional({ description: 'Sub-specialization', example: 'Interventional Cardiology' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  subSpecialization?: string;

  @ApiProperty({ description: 'Medical license number (must be unique)', example: 'MD123456' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  licenseNumber: string;

  @ApiProperty({ description: 'License expiry date (must be future date)', example: '2030-12-31' })
  @IsDateString()
  @IsNotEmpty()
  licenseExpiryDate: string;

  @ApiPropertyOptional({ description: 'License issuing authority', example: 'Medical Council' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  licenseIssuingAuthority?: string;

  @ApiProperty({ description: 'Medical degree', example: 'MBBS, MD' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  medicalDegree: string;

  @ApiPropertyOptional({ description: 'Additional certifications', type: [CertificationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificationDto)
  additionalCertifications?: CertificationDto[];

  @ApiPropertyOptional({ description: 'Board certifications', type: [BoardCertificationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BoardCertificationDto)
  boardCertifications?: BoardCertificationDto[];

  @ApiProperty({ description: 'Years of professional experience', example: 10 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  @Max(60)
  yearsOfExperience: number;

  @ApiProperty({ description: 'Consultation fee in USD', example: 150 })
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  consultationFee: number;

  @ApiPropertyOptional({ description: 'Currency code', example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({ description: 'Consultation duration in minutes', example: 30, default: 30 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  consultationDuration?: number;

  @ApiPropertyOptional({
    description: 'Available days of the week',
    example: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  availableDays?: string[];

  @ApiPropertyOptional({
    description: 'Available time slots for each day',
    example: {
      monday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
      tuesday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }]
    }
  })
  @IsOptional()
  @IsObject()
  availableTimeSlots?: {
    [key: string]: TimeSlotDto[];
  };

  @ApiPropertyOptional({ description: 'Maximum patients per day', example: 20, default: 20 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  maxPatientsPerDay?: number;

  @ApiPropertyOptional({ description: 'Department', example: 'Cardiology' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiPropertyOptional({ description: 'Designation/Title', example: 'Senior Consultant' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  designation?: string;

  @ApiPropertyOptional({ description: 'Professional bio', example: 'Experienced cardiologist...' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ description: 'Languages spoken', example: ['English', 'Spanish', 'French'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languagesSpoken?: string[];

  @ApiPropertyOptional({ description: 'Awards and recognitions', type: [AwardDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AwardDto)
  awards?: AwardDto[];

  @ApiPropertyOptional({ description: 'Publications', type: [PublicationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PublicationDto)
  publications?: PublicationDto[];

  @ApiPropertyOptional({ description: 'Profile image URL or base64' })
  @IsOptional()
  @IsString()
  profileImage?: string;

  @ApiPropertyOptional({ description: 'Doctor status', enum: DoctorStatus, default: DoctorStatus.ACTIVE })
  @IsOptional()
  @IsEnum(DoctorStatus)
  status?: DoctorStatus;

  @ApiPropertyOptional({ description: 'Whether accepting new patients', default: true })
  @IsOptional()
  isAcceptingPatients?: boolean;
}
