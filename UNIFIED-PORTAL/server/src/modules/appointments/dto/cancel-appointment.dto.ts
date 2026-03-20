import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CancellationReason } from '../entities/appointment.entity';

export class CancelAppointmentDto {
  @ApiProperty({ enum: CancellationReason })
  @IsEnum(CancellationReason)
  cancellationReason: CancellationReason;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cancellationNotes?: string;
}
