import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class ProcessPaymentDto {
  @ApiProperty({ example: 'TXN-123456789', maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  transactionId: string;

  @ApiProperty({ example: 'CONF-987654321', maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  confirmationNumber: string;

  @ApiPropertyOptional({ type: 'string' })
  @IsOptional()
  @IsString()
  notes?: string;
}
