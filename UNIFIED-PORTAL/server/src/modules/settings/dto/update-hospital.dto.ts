import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsObject,
  IsArray,
  ValidateNested,
  IsInt,
  Min,
  IsBoolean,
  IsEnum,
  Length,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';
import { HospitalType } from '../entities/hospital.entity';

class AddressDto {
  @ApiProperty({ description: 'Street address', example: '123 Main Street' })
  @IsString()
  street: string;

  @ApiProperty({ description: 'City', example: 'New York' })
  @IsString()
  city: string;

  @ApiProperty({ description: 'State/Province', example: 'NY' })
  @IsString()
  state: string;

  @ApiProperty({ description: 'Country', example: 'USA' })
  @IsString()
  country: string;

  @ApiProperty({ description: 'Postal code', example: '10001' })
  @IsString()
  postalCode: string;

  @ApiProperty({
    description: 'GPS coordinates',
    required: false,
    example: { latitude: 40.7128, longitude: -74.0060 }
  })
  @IsOptional()
  @IsObject()
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

class WorkingHoursDto {
  @ApiProperty({ description: 'Opening time', example: '08:00' })
  @IsString()
  open: string;

  @ApiProperty({ description: 'Closing time', example: '18:00' })
  @IsString()
  close: string;

  @ApiProperty({ description: 'Open 24 hours', required: false })
  @IsOptional()
  @IsBoolean()
  is24Hours?: boolean;
}

class AccreditationDto {
  @ApiProperty({ description: 'Accreditation name', example: 'JCI Accreditation' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Issuing body', example: 'Joint Commission International' })
  @IsString()
  issuingBody: string;

  @ApiProperty({ description: 'Issue date', example: '2023-01-01' })
  @IsString()
  issueDate: string;

  @ApiProperty({ description: 'Expiry date', required: false, example: '2026-01-01' })
  @IsOptional()
  @IsString()
  expiryDate?: string;

  @ApiProperty({ description: 'Certificate number', required: false, example: 'JCI-12345' })
  @IsOptional()
  @IsString()
  certificateNumber?: string;
}

class BankAccountDto {
  @ApiProperty({ description: 'Bank name', example: 'Chase Bank' })
  @IsString()
  bankName: string;

  @ApiProperty({ description: 'Account number', example: '1234567890' })
  @IsString()
  accountNumber: string;

  @ApiProperty({ description: 'Account holder name', example: 'General Hospital Inc.' })
  @IsString()
  accountName: string;

  @ApiProperty({ description: 'IFSC code (India)', required: false })
  @IsOptional()
  @IsString()
  ifscCode?: string;

  @ApiProperty({ description: 'SWIFT code', required: false })
  @IsOptional()
  @IsString()
  swiftCode?: string;

  @ApiProperty({ description: 'Routing number (US)', required: false })
  @IsOptional()
  @IsString()
  routingNumber?: string;
}

export class UpdateHospitalDto {
  @ApiProperty({ description: 'Hospital name', example: 'General Hospital', required: false })
  @IsOptional()
  @IsString()
  @Length(2, 255)
  name?: string;

  @ApiProperty({
    description: 'Hospital type',
    enum: HospitalType,
    required: false
  })
  @IsOptional()
  @IsEnum(HospitalType)
  type?: HospitalType;

  @ApiProperty({ description: 'Contact email', example: 'info@hospital.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: 'Primary phone number', example: '+1-555-0123', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Emergency phone number', required: false })
  @IsOptional()
  @IsString()
  emergencyPhone?: string;

  @ApiProperty({ description: 'Website URL', required: false })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiProperty({ description: 'Hospital address', type: AddressDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;

  @ApiProperty({ description: 'Total number of beds', example: 200, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  totalBeds?: number;

  @ApiProperty({ description: 'Number of ICU beds', example: 20, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  icuBeds?: number;

  @ApiProperty({ description: 'Number of operation theaters', example: 5, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  operationTheaters?: number;

  @ApiProperty({
    description: 'List of departments',
    example: ['Cardiology', 'Neurology', 'Orthopedics'],
    required: false,
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiProperty({
    description: 'List of specializations',
    example: ['Heart Surgery', 'Brain Surgery'],
    required: false,
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specializations?: string[];

  @ApiProperty({
    description: 'List of facilities',
    example: ['Pharmacy', 'Laboratory', 'Radiology'],
    required: false,
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  facilities?: string[];

  @ApiProperty({
    description: 'Accreditations',
    type: [AccreditationDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccreditationDto)
  accreditations?: AccreditationDto[];

  @ApiProperty({
    description: 'Certifications',
    type: [AccreditationDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccreditationDto)
  certifications?: AccreditationDto[];

  @ApiProperty({
    description: 'Working hours for each day',
    required: false,
    example: {
      monday: { open: '08:00', close: '18:00' },
      tuesday: { open: '08:00', close: '18:00' }
    }
  })
  @IsOptional()
  @IsObject()
  workingHours?: {
    [key: string]: WorkingHoursDto;
  };

  @ApiProperty({ description: 'Emergency services available', required: false })
  @IsOptional()
  @IsBoolean()
  emergencyServices?: boolean;

  @ApiProperty({ description: 'Ambulance service available', required: false })
  @IsOptional()
  @IsBoolean()
  ambulanceService?: boolean;

  @ApiProperty({ description: 'Tax ID', required: false })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({
    description: 'Bank account information',
    type: BankAccountDto,
    required: false
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BankAccountDto)
  bankAccount?: BankAccountDto;

  @ApiProperty({ description: 'Hospital logo URL or Base64', required: false })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ description: 'Timezone', example: 'America/New_York', required: false })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiProperty({ description: 'Currency code', example: 'USD', required: false })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiProperty({ description: 'Default language', example: 'en', required: false })
  @IsOptional()
  @IsString()
  @Length(2, 10)
  defaultLanguage?: string;

  @ApiProperty({
    description: 'Additional settings',
    required: false,
    example: {
      allowOnlineBooking: true,
      requireInsurance: false,
      autoAssignDoctor: true
    }
  })
  @IsOptional()
  @IsObject()
  settings?: {
    allowOnlineBooking?: boolean;
    requireInsurance?: boolean;
    autoAssignDoctor?: boolean;
    enableTelemedicine?: boolean;
    [key: string]: any;
  };
}
