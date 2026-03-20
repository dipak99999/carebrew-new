import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsUUID,
  IsOptional,
  IsString,
  IsBoolean,
  MaxLength,
} from 'class-validator';
import { EntityType, DocumentType } from '../entities/document.entity';

export class UploadDocumentDto {
  @ApiProperty({
    description: 'Type of entity this document belongs to',
    enum: EntityType,
    example: EntityType.PATIENT,
  })
  @IsEnum(EntityType)
  @IsNotEmpty()
  entityType: EntityType;

  @ApiProperty({
    description: 'ID of the entity this document belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  entityId: string;

  @ApiProperty({
    description: 'Type of document',
    enum: DocumentType,
    example: DocumentType.MEDICAL_REPORT,
  })
  @IsEnum(DocumentType)
  @IsNotEmpty()
  documentType: DocumentType;

  @ApiPropertyOptional({
    description: 'Category of the document',
    example: 'Radiology',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({
    description: 'Whether the document contains sensitive information',
    example: true,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isSensitive?: boolean;

  @ApiPropertyOptional({
    description: 'Description of the document',
    example: 'Chest X-ray showing clear lungs',
  })
  @IsString()
  @IsOptional()
  description?: string;
}
