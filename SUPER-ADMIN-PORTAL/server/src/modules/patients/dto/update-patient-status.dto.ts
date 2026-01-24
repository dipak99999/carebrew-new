import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsIn } from 'class-validator';

export class UpdatePatientStatusDto {
  @ApiProperty({
    example: 'active',
    enum: ['active', 'inactive', 'suspended']
  })
  @IsNotEmpty()
  @IsIn(['active', 'inactive', 'suspended'])
  status: string;

  @ApiPropertyOptional({ example: 'Account suspended due to policy violation' })
  @IsString()
  reason?: string;
}
