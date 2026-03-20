import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { VerificationStatus } from '../entities/doctor.entity';

export class VerifyDoctorDto {
  @ApiProperty({
    description: 'Verification status',
    enum: VerificationStatus,
    example: VerificationStatus.VERIFIED
  })
  @IsEnum(VerificationStatus)
  @IsNotEmpty()
  verificationStatus: VerificationStatus;

  @ApiPropertyOptional({
    description: 'Verification notes (required if rejecting)',
    example: 'License verified with medical council'
  })
  @IsOptional()
  @IsString()
  verificationNotes?: string;
}
