import { IsString, IsOptional, IsBoolean, IsNumber, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTransportDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  airportPickupRequired?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  airportPickupDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  airportPickupTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  airportPickupDriver?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  airportPickupCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  localTransportArrangements?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  transportCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transportNotes?: string;
}
