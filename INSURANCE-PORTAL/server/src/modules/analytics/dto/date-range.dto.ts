import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsDateString } from 'class-validator';

export class DateRangeDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'date',
    example: '2026-01-01',
    description: 'Start date for the analytics period',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'date',
    example: '2026-01-31',
    description: 'End date for the analytics period (defaults to today)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
