import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { FileCategory } from '../interfaces/uploaded-file.interface';

export class UploadFileDto {
  @ApiProperty({
    description: 'File category (determines subdirectory)',
    enum: FileCategory,
    example: FileCategory.AVATAR,
    required: false,
  })
  @IsOptional()
  @IsEnum(FileCategory)
  category?: FileCategory;

  @ApiProperty({
    description: 'Additional metadata for the file',
    example: 'Profile picture',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class DeleteFileDto {
  @ApiProperty({
    description: 'Filename to delete',
    example: '1706095200000-abc123-profile.jpg',
  })
  @IsString()
  filename: string;

  @ApiProperty({
    description: 'File category (subdirectory)',
    enum: FileCategory,
    example: FileCategory.AVATAR,
  })
  @IsEnum(FileCategory)
  category: FileCategory;
}
