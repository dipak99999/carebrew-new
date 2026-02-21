import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckEmailDto {
  @ApiProperty({ example: 'hospital@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class SendAddAccessOtpDto {
  @ApiProperty({ example: 'hospital@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class AddHospitalAccessDto {
  @ApiProperty({ example: 'hospital@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '123456' })
  @IsOptional()
  @IsString()
  otp?: string;

  // Hospital Info
  @ApiProperty({ example: 'City General Hospital' })
  @IsString()
  @IsNotEmpty()
  hospitalName: string;

  @ApiProperty({ example: 'info@cityhospital.com' })
  @IsEmail()
  @IsNotEmpty()
  hospitalEmail: string;

  @ApiProperty({ example: '+91-1234567890' })
  @IsString()
  @IsNotEmpty()
  hospitalPhone: string;

  @ApiPropertyOptional({ example: 'Multi-Specialty' })
  @IsOptional()
  @IsString()
  hospitalType?: string;

  @ApiPropertyOptional({ example: 'HSP123456' })
  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @ApiPropertyOptional({ example: 'GSTIN123456' })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiPropertyOptional({ example: 'NABH' })
  @IsOptional()
  @IsString()
  accreditation?: string;

  @ApiPropertyOptional({ example: 'NABH2024' })
  @IsOptional()
  @IsString()
  accreditationNumber?: string;

  @ApiPropertyOptional({ example: '2005' })
  @IsOptional()
  @IsString()
  yearEstablished?: string;

  @ApiPropertyOptional({ example: 'https://cityhospital.com' })
  @IsOptional()
  @IsString()
  websiteUrl?: string;

  // Infrastructure
  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @IsNumber()
  totalBeds?: number;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsNumber()
  icuBeds?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  operationTheaters?: number;

  // Staff
  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @IsNumber()
  numberOfDoctors?: number;

  @ApiPropertyOptional({ example: 150 })
  @IsOptional()
  @IsNumber()
  numberOfNurses?: number;

  // Services
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasEmergency?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  emergencyOpen24x7?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasAmbulance?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasBloodBank?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasPharmacy?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  hasDiagnostics?: boolean;

  @ApiPropertyOptional({ example: ['Cardiology', 'Neurology', 'Orthopedics'] })
  @IsOptional()
  @IsArray()
  specialties?: string[];
}

export class RegisterHospitalAdminDto extends AddHospitalAccessDto {
  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ example: '+91-9876543210' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '1985-05-15' })
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ example: 'male' })
  @IsOptional()
  @IsString()
  gender?: string;

  // Address fields (shared across portals)
  @ApiPropertyOptional({ example: '123 Hospital Road' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Mumbai' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Maharashtra' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: 'India' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: '400001' })
  @IsOptional()
  @IsString()
  pincode?: string;

  @ApiPropertyOptional({ example: 'uuid-invite-token' })
  @IsOptional()
  @IsString()
  inviteToken?: string;
}
