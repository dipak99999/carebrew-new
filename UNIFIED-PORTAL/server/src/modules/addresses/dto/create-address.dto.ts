import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AddressType } from '../../users/entities/user.entity';

export class CreateAddressDto {
  @ApiProperty({ description: 'Street address' })
  @IsString()
  @Length(1, 255)
  street: string;

  @ApiPropertyOptional({ description: 'Apartment, suite, unit, etc.' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  apartment?: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @Length(1, 100)
  city: string;

  @ApiPropertyOptional({ description: 'State or province' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  state?: string;

  @ApiProperty({ description: 'Country' })
  @IsString()
  @Length(1, 100)
  country: string;

  @ApiProperty({ description: 'ZIP or postal code' })
  @IsString()
  @Length(1, 20)
  zipCode: string;

  @ApiPropertyOptional({ enum: AddressType, default: AddressType.HOME })
  @IsOptional()
  @IsEnum(AddressType)
  type?: AddressType;

  @ApiPropertyOptional({ description: 'Set as default address', default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: 'Custom label for the address' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  label?: string;

  @ApiPropertyOptional({ description: 'Latitude coordinate' })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Longitude coordinate' })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
