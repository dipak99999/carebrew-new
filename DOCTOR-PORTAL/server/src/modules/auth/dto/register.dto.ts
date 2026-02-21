import {
  IsEmail,
  IsString,
  MinLength,
  IsNotEmpty,
  Matches,
  IsOptional,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'dr.john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-zA-Z\d@$!%*?&]/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ example: '+1234567890' })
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

  @ApiPropertyOptional({ example: 'Indian' })
  @IsOptional()
  @IsString()
  nationality?: string;

  // Address fields (shared across portals)
  @ApiPropertyOptional({ example: '123 Medical Street' })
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

  @ApiPropertyOptional({ example: 'uuid-invite-token' })
  @IsOptional()
  @IsString()
  inviteToken?: string;
}
