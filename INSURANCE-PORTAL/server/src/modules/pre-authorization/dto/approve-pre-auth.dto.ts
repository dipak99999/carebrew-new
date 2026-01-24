import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsDateString,
  IsString,
  Min,
} from 'class-validator';

export class ApprovePreAuthDto {
  @ApiProperty({ example: 12000, type: 'number' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  approvedAmount: number;

  @ApiPropertyOptional({
    type: 'string',
    format: 'date-time',
    description: 'Expiry date (defaults to 90 days from approval)',
  })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  reviewerNotes?: string;
}
