import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsDate,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  TravelStatus,
  VisaStatus,
  AccommodationType,
} from '../entities/travel-arrangement.entity';

export class CreateTravelArrangementDto {
  @ApiProperty()
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  scheduledTreatmentId?: string;

  @ApiProperty()
  @IsUUID()
  coordinatorId: string;

  @ApiPropertyOptional({ enum: TravelStatus })
  @IsOptional()
  @IsEnum(TravelStatus)
  status?: TravelStatus;

  // Visa Section
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  visaRequired?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaType?: string;

  @ApiPropertyOptional({ enum: VisaStatus })
  @IsOptional()
  @IsEnum(VisaStatus)
  visaStatus?: VisaStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  visaApplicationDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  visaApprovalDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  visaExpiryDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaDocumentUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaNotes?: string;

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

  // Accommodation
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

  // Transport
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

  // Costs
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  totalEstimatedCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  totalActualCost?: number;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  // Other
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itineraryDocumentUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialRequirements?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  internalNotes?: string;
}
