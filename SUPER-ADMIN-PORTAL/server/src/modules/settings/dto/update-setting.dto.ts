import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsIn } from 'class-validator';

export class UpdateSettingDto {
  @ApiProperty({ example: 'New Value' })
  @IsNotEmpty()
  @IsString()
  value: string;

  @ApiPropertyOptional({ example: 'Description of this setting' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'string' })
  @IsOptional()
  @IsIn(['string', 'number', 'boolean', 'json'])
  dataType?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
