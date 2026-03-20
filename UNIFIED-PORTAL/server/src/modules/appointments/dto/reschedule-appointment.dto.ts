import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString } from 'class-validator';

export class RescheduleAppointmentDto {
  @ApiProperty()
  @IsDateString()
  newScheduledAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}
