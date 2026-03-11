import { IsString, IsOptional, IsArray, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTreatmentRequestDto {
  @ApiProperty({ description: 'Provider ID (hospital or doctor)' })
  @IsUUID()
  providerId: string;

  @ApiPropertyOptional({ description: 'Procedure name' })
  @IsOptional()
  @IsString()
  procedure?: string;

  @ApiProperty({ description: 'Medical summary from patient' })
  @IsString()
  medicalSummary: string;

  @ApiPropertyOptional({ description: 'Preferred treatment date' })
  @IsOptional()
  @IsString()
  preferredDate?: string;

  @ApiPropertyOptional({ description: 'Attached medical record IDs' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachedRecordIds?: string[];

  @ApiPropertyOptional({ description: 'Payment method', enum: ['self', 'insurance', 'loan'] })
  @IsOptional()
  @IsString()
  paymentMethod?: string;
}
