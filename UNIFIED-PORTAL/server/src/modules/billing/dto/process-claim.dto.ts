import { IsEnum, IsNumber, IsString, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClaimStatus } from '../entities/insurance-claim.entity';

export class ProcessClaimDto {
  @ApiProperty({
    enum: ClaimStatus,
    example: ClaimStatus.APPROVED,
    description: 'New claim status',
  })
  @IsEnum(ClaimStatus)
  status: ClaimStatus;

  @ApiPropertyOptional({ example: 1200.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  approvedAmount?: number;

  @ApiPropertyOptional({ example: 'Missing required documentation' })
  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @ApiPropertyOptional({ example: 'INS-REF-123456' })
  @IsOptional()
  @IsString()
  insuranceReferenceNumber?: string;
}
