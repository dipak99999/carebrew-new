import { IsString, IsEnum, IsOptional, IsNumber, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AccommodationType } from '../entities/travel-arrangement.entity';

export class UpdateAccommodationDto {
  @ApiPropertyOptional({ enum: AccommodationType })
  @IsOptional()
  @IsEnum(AccommodationType)
  accommodationType?: AccommodationType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accommodationName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accommodationAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  checkInDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  checkOutDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roomType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  accommodationCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accommodationBookingReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accommodationContactName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accommodationContactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accommodationNotes?: string;
}
