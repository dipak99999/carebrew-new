import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JourneyStatus } from '../../../common/enums/journey-status.enum';

export class UpdateJourneyStatusDto {
  @ApiProperty({ enum: JourneyStatus })
  @IsEnum(JourneyStatus)
  journeyStatus: JourneyStatus;

  @ApiPropertyOptional({ example: 'Patient has submitted all required documents' })
  @IsOptional()
  @IsString()
  notes?: string;
}
