import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsArray, IsObject, IsBoolean, IsNumber, IsPositive, ArrayMinSize, IsString } from 'class-validator';

export class UpdateAvailabilityDto {
  @ApiPropertyOptional({
    description: 'Available days of the week',
    example: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  availableDays?: string[];

  @ApiPropertyOptional({
    description: 'Available time slots for each day',
    example: {
      monday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
      tuesday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }]
    }
  })
  @IsOptional()
  @IsObject()
  availableTimeSlots?: {
    [key: string]: Array<{
      start: string;
      end: string;
    }>;
  };

  @ApiPropertyOptional({ description: 'Maximum patients per day', example: 20 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  maxPatientsPerDay?: number;

  @ApiPropertyOptional({ description: 'Whether accepting new patients', example: true })
  @IsOptional()
  @IsBoolean()
  isAcceptingPatients?: boolean;

  @ApiPropertyOptional({ description: 'Consultation duration in minutes', example: 30 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  consultationDuration?: number;
}
