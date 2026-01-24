import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsUUID,
  IsString,
  IsDateString,
  IsBoolean,
  IsOptional,
  MaxLength,
} from 'class-validator';
import {
  CredentialEntityType,
  CredentialType,
} from '../entities/credential.entity';

export class CreateCredentialDto {
  @ApiProperty({
    description: 'Type of entity this credential belongs to',
    enum: CredentialEntityType,
    example: CredentialEntityType.DOCTOR,
  })
  @IsEnum(CredentialEntityType)
  @IsNotEmpty()
  entityType: CredentialEntityType;

  @ApiProperty({
    description: 'ID of the entity (hospital or doctor)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  entityId: string;

  @ApiProperty({
    description: 'Type of credential',
    enum: CredentialType,
    example: CredentialType.MEDICAL_LICENSE,
  })
  @IsEnum(CredentialType)
  @IsNotEmpty()
  credentialType: CredentialType;

  @ApiProperty({
    description: 'Name of the credential',
    example: 'Medical License - General Practice',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  credentialName: string;

  @ApiProperty({
    description: 'Authority that issued the credential',
    example: 'Medical Council of India',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  issuingAuthority: string;

  @ApiProperty({
    description: 'Date when the credential was issued',
    example: '2020-01-15',
  })
  @IsDateString()
  @IsNotEmpty()
  issueDate: string;

  @ApiPropertyOptional({
    description: 'Date when the credential expires',
    example: '2025-01-15',
  })
  @IsDateString()
  @IsOptional()
  expiryDate?: string;

  @ApiPropertyOptional({
    description: 'Whether this credential is lifetime valid',
    example: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isLifetime?: boolean;

  @ApiPropertyOptional({
    description: 'Credential number or identifier',
    example: 'MCI-12345-2020',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  credentialNumber?: string;

  @ApiPropertyOptional({
    description: 'Document ID associated with this credential',
    example: '123e4567-e89b-12d3-a456-426614174003',
  })
  @IsUUID()
  @IsOptional()
  documentId?: string;

  @ApiPropertyOptional({
    description: 'URL to the credential document',
  })
  @IsString()
  @IsOptional()
  documentUrl?: string;
}
