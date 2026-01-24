import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

class DischargeMedicationDto {
  @ApiProperty({ description: 'Medication name' })
  @IsString()
  @IsNotEmpty()
  medication: string;

  @ApiProperty({ description: 'Dosage', example: '500mg' })
  @IsString()
  @IsNotEmpty()
  dosage: string;

  @ApiProperty({ description: 'Frequency', example: 'Twice daily' })
  @IsString()
  @IsNotEmpty()
  frequency: string;

  @ApiProperty({ description: 'Duration', example: '14 days' })
  @IsString()
  @IsNotEmpty()
  duration: string;
}

export class DischargePatientDto {
  @ApiProperty({
    description: 'Discharge summary',
    example: 'Patient recovered well from CABG surgery. All vital signs stable.',
  })
  @IsString()
  @IsNotEmpty()
  dischargeSummary: string;

  @ApiPropertyOptional({
    description: 'Discharge medications',
    type: [DischargeMedicationDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DischargeMedicationDto)
  @IsOptional()
  dischargeMedications?: DischargeMedicationDto[];

  @ApiProperty({
    description: 'Discharge instructions',
    example: 'Rest for 2 weeks. No heavy lifting. Follow-up in 7 days.',
  })
  @IsString()
  @IsNotEmpty()
  dischargeInstructions: string;

  @ApiPropertyOptional({
    description: 'Actual discharge date',
    example: '2026-02-08',
  })
  @IsDateString()
  @IsOptional()
  actualDischargeDate?: string;

  @ApiPropertyOptional({
    description: 'Follow-up instructions',
  })
  @IsString()
  @IsOptional()
  followUpInstructions?: string;
}
