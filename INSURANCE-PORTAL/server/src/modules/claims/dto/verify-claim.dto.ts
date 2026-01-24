import { IsUUID, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyClaimDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  claimId: string;

  @ApiPropertyOptional({ example: 'All documents verified and in order' })
  @IsOptional()
  @IsString()
  notes?: string;
}
