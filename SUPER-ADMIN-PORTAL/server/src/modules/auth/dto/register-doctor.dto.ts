import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Matches,
  IsOptional,
  IsBoolean,
  IsNumber,
} from 'class-validator';

export class RegisterDoctorDto {
  // Personal Information
  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'doctor@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '+1234567890' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '1985-05-15' })
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ example: 'Male' })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ example: '123 Medical Center Drive' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'New York' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'NY' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: 'USA' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: '10001' })
  @IsOptional()
  @IsString()
  pincode?: string;

  // Professional Credentials
  @ApiProperty({ example: 'MD-123456789' })
  @IsString()
  @IsNotEmpty()
  medicalLicenseNumber: string;

  @ApiPropertyOptional({ example: '2025-12-31' })
  @IsOptional()
  @IsString()
  licenseExpiryDate?: string;

  @ApiPropertyOptional({ example: 'State Medical Council' })
  @IsOptional()
  @IsString()
  medicalCouncilRegistration?: string;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsOptional()
  @IsString()
  npiNumber?: string;

  @ApiPropertyOptional({ example: 'AB1234567' })
  @IsOptional()
  @IsString()
  deaNumber?: string;

  @ApiProperty({ example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  primarySpecialization: string;

  @ApiPropertyOptional({ example: 'Interventional Cardiology' })
  @IsOptional()
  @IsString()
  subSpecialization?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  yearsOfExperience?: number;

  // Education & Qualifications
  @ApiPropertyOptional({ example: 'MD' })
  @IsOptional()
  @IsString()
  highestDegree?: string;

  @ApiPropertyOptional({ example: 'Harvard Medical School' })
  @IsOptional()
  @IsString()
  university?: string;

  @ApiPropertyOptional({ example: '2015' })
  @IsOptional()
  @IsString()
  graduationYear?: string;

  @ApiPropertyOptional({ example: 'FACC, Board Certified' })
  @IsOptional()
  @IsString()
  additionalCertifications?: string;

  // Practice Details
  @ApiPropertyOptional({ example: 'City General Hospital' })
  @IsOptional()
  @IsString()
  currentHospital?: string;

  @ApiPropertyOptional({ example: '150' })
  @IsOptional()
  @IsString()
  consultationFee?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  availableForTeleconsultation?: boolean;

  @ApiPropertyOptional({ example: 'English, Spanish' })
  @IsOptional()
  @IsString()
  languagesSpoken?: string;

  @ApiPropertyOptional({ example: 'Mon-Fri 9AM-5PM' })
  @IsOptional()
  @IsString()
  consultationHours?: string;

  @ApiPropertyOptional({ example: 'Experienced cardiologist with 10+ years...' })
  @IsOptional()
  @IsString()
  professionalBio?: string;

  // Security
  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password: string;
}
