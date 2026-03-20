import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class RecordVitalsDto {
  @ApiPropertyOptional({
    description: 'Blood pressure',
    example: '120/80',
  })
  @IsString()
  @IsOptional()
  bloodPressure?: string;

  @ApiPropertyOptional({
    description: 'Heart rate (BPM)',
    example: 72,
  })
  @IsNumber()
  @Min(0)
  @Max(300)
  @IsOptional()
  heartRate?: number;

  @ApiPropertyOptional({
    description: 'Temperature (Celsius)',
    example: 37.2,
  })
  @IsNumber()
  @Min(30)
  @Max(45)
  @IsOptional()
  temperature?: number;

  @ApiPropertyOptional({
    description: 'Respiratory rate (breaths per minute)',
    example: 16,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  respiratoryRate?: number;

  @ApiPropertyOptional({
    description: 'Oxygen saturation (%)',
    example: 98,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  oxygenSaturation?: number;
}
