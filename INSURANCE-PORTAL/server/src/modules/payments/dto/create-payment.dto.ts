import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsUUID,
  IsNumber,
  IsEnum,
  IsOptional,
  IsDateString,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PaymentMethod } from '../entities/payment.entity';

export class CreatePaymentDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsNotEmpty()
  @IsUUID()
  claimId: string;

  @ApiProperty({ example: 15000, type: 'number' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({
    enum: PaymentMethod,
    example: PaymentMethod.BANK_TRANSFER,
  })
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @ApiProperty({ example: 'City General Hospital', maxLength: 500 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  recipientName: string;

  @ApiPropertyOptional({ example: '1234567890', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  recipientAccount?: string;

  @ApiPropertyOptional({ example: 'Bank of America', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  recipientBank?: string;
}
