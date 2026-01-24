import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDateString,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CredentialType,
  CredentialStatus,
} from '../entities/provider-credential.entity';

export class CreateCredentialDto {
  @ApiProperty({
    enum: CredentialType,
    example: CredentialType.LICENSE,
    description: 'Type of credential',
  })
  @IsEnum(CredentialType)
  @IsNotEmpty()
  credentialType: CredentialType;

  @ApiProperty({ example: 'LIC-12345-6789', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  credentialNumber: string;

  @ApiProperty({ example: 'State Medical Board', maxLength: 300 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  issuingAuthority: string;

  @ApiProperty({ example: '2020-01-01', description: 'Issue date' })
  @IsDateString()
  @IsNotEmpty()
  issueDate: string;

  @ApiProperty({ example: '2025-12-31', description: 'Expiry date' })
  @IsDateString()
  @IsNotEmpty()
  expiryDate: string;

  @ApiPropertyOptional({
    enum: CredentialStatus,
    default: CredentialStatus.ACTIVE,
    example: CredentialStatus.ACTIVE,
  })
  @IsEnum(CredentialStatus)
  @IsOptional()
  status?: CredentialStatus;

  @ApiPropertyOptional({ example: '/uploads/credentials/document.pdf' })
  @IsString()
  @IsOptional()
  documentUrl?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  documentHash?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsString()
  @IsOptional()
  notes?: string;
}
