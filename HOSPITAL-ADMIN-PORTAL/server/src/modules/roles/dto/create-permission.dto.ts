import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty({
    description: 'Resource that this permission applies to',
    example: 'patients',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  resource: string;

  @ApiProperty({
    description: 'Action that can be performed on the resource',
    example: 'create',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  action: string;

  @ApiProperty({
    description:
      'Permission code (auto-generated from resource.action if not provided)',
    example: 'patients.create',
    maxLength: 150,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  @Matches(/^[a-z0-9_-]+\.[a-z0-9_-]+$/, {
    message: 'Code must follow the pattern: resource.action',
  })
  code?: string;

  @ApiProperty({
    description: 'Description of what this permission allows',
    example: 'Allows creating new patient records',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Category for grouping permissions',
    example: 'clinical',
    enum: ['clinical', 'administrative', 'financial', 'compliance'],
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  category?: string;
}
