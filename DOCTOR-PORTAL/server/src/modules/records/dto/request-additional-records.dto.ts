import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, MaxLength } from 'class-validator';

export class RequestAdditionalRecordsDto {
  @ApiProperty()
  @IsString()
  patientCaseId: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @MaxLength(255)
  requestTitle: string;

  @ApiProperty()
  @IsString()
  requestDescription: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requestedDocuments?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  urgency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deadline?: string;
}
