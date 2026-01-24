import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ApproveProviderDto {
  @ApiPropertyOptional({ example: 'Provider approved after document verification' })
  @IsOptional()
  @IsString()
  notes?: string;
}
