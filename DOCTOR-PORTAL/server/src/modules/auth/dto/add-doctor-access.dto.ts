import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckEmailDto {
  @ApiProperty({ example: 'doctor@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class SendAddAccessOtpDto {
  @ApiProperty({ example: 'doctor@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class AddDoctorAccessDto {
  @ApiProperty({ example: 'doctor@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  otp: string;

  // Credentials
  @ApiProperty({ example: 'MCI123456' })
  @IsString()
  @IsNotEmpty()
  medicalLicenseNumber: string;

  @ApiPropertyOptional({ example: '2028-12-31' })
  @IsOptional()
  @IsString()
  licenseExpiryDate?: string;

  @ApiPropertyOptional({ example: 'REG789' })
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

  // Specialization
  @ApiProperty({ example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  primarySpecialization: string;

  @ApiPropertyOptional({ example: 'Interventional Cardiology' })
  @IsOptional()
  @IsString()
  subSpecialization?: string;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  yearsOfExperience?: number;

  // Education
  @ApiPropertyOptional({ example: 'MD' })
  @IsOptional()
  @IsString()
  highestDegree?: string;

  @ApiPropertyOptional({ example: 'AIIMS Delhi' })
  @IsOptional()
  @IsString()
  university?: string;

  @ApiPropertyOptional({ example: '2010' })
  @IsOptional()
  @IsString()
  graduationYear?: string;

  @ApiPropertyOptional({ example: 'FACC, FSCAI' })
  @IsOptional()
  @IsString()
  additionalCertifications?: string;

  // Practice
  @ApiPropertyOptional({ example: 'Apollo Hospital' })
  @IsOptional()
  @IsString()
  currentHospital?: string;

  @ApiPropertyOptional({ example: '1500' })
  @IsOptional()
  @IsString()
  consultationFee?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  availableForTeleconsultation?: boolean;

  @ApiPropertyOptional({ example: 'English, Hindi' })
  @IsOptional()
  @IsString()
  languagesSpoken?: string;

  @ApiPropertyOptional({ example: 'Mon-Fri 10AM-6PM' })
  @IsOptional()
  @IsString()
  consultationHours?: string;

  @ApiPropertyOptional({ example: 'Senior Cardiologist with 15 years experience...' })
  @IsOptional()
  @IsString()
  professionalBio?: string;
}
