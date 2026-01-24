import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class Enable2FADto {
  @ApiPropertyOptional({
    description: 'Optional field for future use',
    example: 'Optional metadata'
  })
  @IsOptional()
  @IsString()
  metadata?: string;
}
