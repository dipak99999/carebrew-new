import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { CredentialStatus } from '../entities/credential.entity';

export class VerifyCredentialDto {
  @ApiProperty({
    description: 'Verification status',
    enum: CredentialStatus,
    example: CredentialStatus.VERIFIED,
  })
  @IsEnum(CredentialStatus)
  @IsNotEmpty()
  verificationStatus: CredentialStatus;

  @ApiPropertyOptional({
    description: 'Notes about the verification',
    example: 'Verified with issuing authority on 2024-01-20',
  })
  @IsString()
  @IsOptional()
  verificationNotes?: string;

  @ApiPropertyOptional({
    description: 'Blockchain hash for verification',
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  blockchainHash?: string;
}
