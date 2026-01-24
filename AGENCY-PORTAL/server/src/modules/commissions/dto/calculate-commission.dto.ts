import { IsNumber, IsEnum, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CommissionType } from '../entities/commission-record.entity';

export class CalculateCommissionDto {
  @ApiProperty()
  @IsUUID()
  hospitalId: string;

  @ApiProperty()
  @IsUUID()
  scheduledTreatmentId: string;

  @ApiProperty()
  @IsUUID()
  patientId: string;

  @ApiProperty()
  @IsNumber()
  treatmentCost: number;

  @ApiProperty()
  @IsNumber()
  commissionRate: number;

  @ApiPropertyOptional({ enum: CommissionType, default: CommissionType.PERCENTAGE })
  @IsOptional()
  @IsEnum(CommissionType)
  commissionType?: CommissionType;

  @ApiPropertyOptional()
  @IsOptional()
  notes?: string;
}
