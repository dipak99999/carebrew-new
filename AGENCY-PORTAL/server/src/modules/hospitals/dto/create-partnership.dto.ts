import {
  IsUUID,
  IsEnum,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsString,
  IsArray,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  CommissionStructure,
  PartnershipStatus,
} from '../entities/agency-hospital-partnership.entity';

class TieredRate {
  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(0)
  min: number;

  @ApiPropertyOptional({ example: 10000 })
  @IsOptional()
  @IsNumber()
  max: number | null;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  @Max(100)
  rate: number;
}

export class CreatePartnershipDto {
  @ApiProperty({ description: 'Hospital UUID' })
  @IsUUID()
  hospitalId: string;

  @ApiPropertyOptional({ enum: PartnershipStatus })
  @IsOptional()
  @IsEnum(PartnershipStatus)
  status?: PartnershipStatus;

  @ApiProperty({ enum: CommissionStructure })
  @IsEnum(CommissionStructure)
  commissionStructure: CommissionStructure;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  commissionRate?: number;

  @ApiPropertyOptional({
    type: [TieredRate],
    example: [
      { min: 0, max: 10000, rate: 10 },
      { min: 10001, max: 50000, rate: 12 },
      { min: 50001, max: null, rate: 15 },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TieredRate)
  tieredRates?: TieredRate[];

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  commissionDueDays?: number;

  @ApiPropertyOptional({ enum: ['net30', 'net45', 'net60', 'net90', 'immediate'] })
  @IsOptional()
  @IsString()
  paymentTerms?: string;

  @ApiPropertyOptional({ example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  contractStartDate?: string;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @IsDateString()
  contractEndDate?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contractDocumentUrl?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  exclusivePartnership?: boolean;

  @ApiPropertyOptional({ example: ['Priority scheduling', '24/7 support'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specialBenefits?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 'Dr. John Smith' })
  @IsOptional()
  @IsString()
  hospitalContactName?: string;

  @ApiPropertyOptional({ example: 'john.smith@hospital.com' })
  @IsOptional()
  @IsString()
  hospitalContactEmail?: string;

  @ApiPropertyOptional({ example: '+911234567890' })
  @IsOptional()
  @IsString()
  hospitalContactPhone?: string;
}
