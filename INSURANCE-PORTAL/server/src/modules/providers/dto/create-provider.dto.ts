import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsEnum,
  IsOptional,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ProviderType,
  NetworkStatus,
} from '../entities/provider.entity';

export class CreateProviderDto {
  @ApiProperty({
    enum: ProviderType,
    example: ProviderType.HOSPITAL,
    description: 'Type of healthcare provider',
  })
  @IsEnum(ProviderType)
  @IsNotEmpty()
  providerType: ProviderType;

  @ApiProperty({ example: 'City General Hospital', maxLength: 500 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  name: string;

  @ApiProperty({
    example: 'PROV-2024-12345',
    maxLength: 100,
    description: 'Unique provider identifier',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/^PROV-\d{4}-\d{5}$/, {
    message: 'Provider ID must be in format PROV-YYYY-XXXXX',
  })
  providerId: string;

  @ApiProperty({ example: 'contact@cityhospital.com', maxLength: 255 })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email: string;

  @ApiProperty({ example: '+1234567890', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format',
  })
  phone: string;

  @ApiProperty({ example: 'United States', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  country: string;

  @ApiPropertyOptional({
    enum: NetworkStatus,
    default: NetworkStatus.OUT_OF_NETWORK,
    example: NetworkStatus.IN_NETWORK,
  })
  @IsEnum(NetworkStatus)
  @IsOptional()
  networkStatus?: NetworkStatus;
}
