import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsArray, IsOptional } from 'class-validator';

export class VerifyProviderDto {
  @ApiProperty({ example: true })
  @IsNotEmpty()
  @IsBoolean()
  verified: boolean;

  @ApiPropertyOptional({ example: ['JCI', 'NABH'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  accreditations?: string[];

  @ApiPropertyOptional({ example: 'All documents verified and credentials confirmed' })
  @IsOptional()
  @IsString()
  notes?: string;
}
