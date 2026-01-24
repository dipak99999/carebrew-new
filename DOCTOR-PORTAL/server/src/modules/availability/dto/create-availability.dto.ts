import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsNumber,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import { DayOfWeek } from '../entities/doctor-availability.entity';

export class CreateAvailabilityDto {
  @ApiProperty({ enum: DayOfWeek })
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @ApiProperty()
  @IsString()
  startTime: string; // HH:MM format

  @ApiProperty()
  @IsString()
  endTime: string; // HH:MM format

  @ApiPropertyOptional({ default: 30 })
  @IsOptional()
  @IsNumber()
  @Min(15)
  @Max(240)
  slotDuration?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowVideoConsultation?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowInPersonConsultation?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  consultationFee?: number;
}
