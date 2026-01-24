import {
  IsOptional,
  IsString,
  IsEnum,
  IsNumber,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ProviderType,
  NetworkStatus,
  VerificationStatus,
} from '../entities/provider.entity';

export class FilterProvidersDto {
  @ApiPropertyOptional({ enum: ProviderType, example: ProviderType.HOSPITAL })
  @IsOptional()
  @IsEnum(ProviderType)
  type?: ProviderType;

  @ApiPropertyOptional({
    enum: NetworkStatus,
    example: NetworkStatus.IN_NETWORK,
  })
  @IsOptional()
  @IsEnum(NetworkStatus)
  networkStatus?: NetworkStatus;

  @ApiPropertyOptional({
    enum: VerificationStatus,
    example: VerificationStatus.VERIFIED,
  })
  @IsOptional()
  @IsEnum(VerificationStatus)
  verificationStatus?: VerificationStatus;

  @ApiPropertyOptional({ example: 'United States' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'City Hospital' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;
}
