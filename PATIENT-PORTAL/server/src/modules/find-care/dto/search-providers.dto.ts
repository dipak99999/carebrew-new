import {
  IsOptional,
  IsString,
  IsEnum,
  IsNumber,
  Min,
  Max,
  IsBoolean,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ProviderType,
  AffiliationType,
} from '../entities/provider.entity';

export class SearchProvidersDto {
  @ApiPropertyOptional({ description: 'Search by name, specialty, or procedure' })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({ enum: ProviderType, description: 'Filter by provider type' })
  @IsOptional()
  @IsEnum(ProviderType)
  type?: ProviderType;

  @ApiPropertyOptional({ enum: AffiliationType, description: 'Filter by affiliation type' })
  @IsOptional()
  @IsEnum(AffiliationType)
  affiliationType?: AffiliationType;

  @ApiPropertyOptional({ description: 'Filter by specialty' })
  @IsOptional()
  @IsString()
  specialty?: string;

  @ApiPropertyOptional({ description: 'Filter by procedure name' })
  @IsOptional()
  @IsString()
  procedure?: string;

  @ApiPropertyOptional({ description: 'Filter by country' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Filter by city' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Filter by address' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Filter by verification status' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  verified?: boolean;

  @ApiPropertyOptional({ description: 'Filter by minimum rating (0-5)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort by field',
    enum: ['rating', 'reviewCount', 'successRate', 'priceRangeMin', 'yearsOfExperience', 'createdAt'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'rating';

  @ApiPropertyOptional({ description: 'Sort order', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}

export class SearchProvidersResponseDto {
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class FilterOptionsDto {
  countries: string[];
  cities: string[];
  specialties: string[];
  affiliationTypes: string[];
}
