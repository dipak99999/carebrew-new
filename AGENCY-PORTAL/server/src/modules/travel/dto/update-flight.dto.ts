import { IsString, IsOptional, IsNumber, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateFlightDto {
  // Outbound Flight
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  outboundFlightNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  outboundAirline?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  outboundDepartureDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  outboundDepartureTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  outboundDepartureAirport?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  outboundArrivalDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  outboundArrivalTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  outboundArrivalAirport?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  outboundCost?: number;

  // Return Flight
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnFlightNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnAirline?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  returnDepartureDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnDepartureTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnDepartureAirport?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  returnArrivalDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnArrivalTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  returnArrivalAirport?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  returnCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  flightBookingReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  flightDocumentUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  flightNotes?: string;
}
