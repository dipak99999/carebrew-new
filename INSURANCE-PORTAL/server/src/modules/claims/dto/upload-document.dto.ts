import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '../entities/claim-document.entity';

export class UploadDocumentDto {
  @ApiProperty({ enum: DocumentType, example: DocumentType.MEDICAL_RECORD })
  @IsEnum(DocumentType)
  @IsNotEmpty()
  documentType: DocumentType;

  @ApiProperty({ type: 'string', format: 'binary' })
  file: Express.Multer.File;
}
