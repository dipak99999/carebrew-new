import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { VerificationStatus } from '../entities/patient-record.entity';

export { VerificationStatus } from '../entities/patient-record.entity';

export class VerifyRecordDto {
  @ApiProperty({ enum: VerificationStatus })
  @IsEnum(VerificationStatus)
  verificationStatus: VerificationStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  verificationNotes?: string;

  @ApiPropertyOptional({ description: 'Reason for rejection/failure' })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
