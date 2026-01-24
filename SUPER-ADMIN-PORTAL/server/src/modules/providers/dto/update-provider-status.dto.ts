import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsIn } from 'class-validator';

export class UpdateProviderStatusDto {
  @ApiProperty({
    example: 'active',
    enum: ['active', 'inactive', 'suspended']
  })
  @IsNotEmpty()
  @IsIn(['active', 'inactive', 'suspended'])
  status: string;

  @ApiPropertyOptional({ example: 'Provider suspended due to patient complaints' })
  @IsString()
  reason?: string;
}
