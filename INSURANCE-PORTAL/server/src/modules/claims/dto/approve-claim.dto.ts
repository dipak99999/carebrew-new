import {
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApproveClaimDto {
  @ApiProperty({ example: 12000 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  approvedAmount: number;

  @ApiPropertyOptional({ example: 'Claim approved with partial coverage' })
  @IsOptional()
  @IsString()
  notes?: string;
}
