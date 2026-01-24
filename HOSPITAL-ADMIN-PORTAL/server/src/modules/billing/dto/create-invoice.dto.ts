import {
  IsString,
  IsUUID,
  IsNumber,
  IsArray,
  IsOptional,
  IsDateString,
  ValidateNested,
  Min,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class LineItemDto {
  @ApiProperty({ example: 'Consultation Fee' })
  @IsString()
  description: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({ example: 150.0 })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiProperty({ example: 150.0 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  taxRate?: number;

  @ApiPropertyOptional({ example: 10.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ example: 'uuid' })
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional({ example: 'uuid' })
  @IsOptional()
  @IsUUID()
  treatmentId?: string;

  @ApiProperty({ example: 'Medical Consultation and Treatment' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Full medical consultation and follow-up treatment' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: [LineItemDto],
    example: [
      {
        description: 'Consultation Fee',
        quantity: 1,
        unitPrice: 150.0,
        amount: 150.0,
      },
      {
        description: 'Lab Tests',
        quantity: 3,
        unitPrice: 50.0,
        amount: 150.0,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LineItemDto)
  lineItems: LineItemDto[];

  @ApiProperty({ example: 300.0 })
  @IsNumber()
  @Min(0)
  subtotal: number;

  @ApiPropertyOptional({ example: 10, description: 'Tax rate in percentage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  taxRate?: number;

  @ApiPropertyOptional({ example: 20.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({ example: '2026-02-28' })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 'Payment due within 30 days' })
  @IsOptional()
  @IsString()
  terms?: string;

  @ApiPropertyOptional({ example: 'Thank you for your business' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 'Patient requested itemized bill' })
  @IsOptional()
  @IsString()
  internalNotes?: string;
}
