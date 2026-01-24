import { IsString, IsEnum, IsOptional, IsBoolean, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { VisaStatus } from '../entities/travel-arrangement.entity';

export class UpdateVisaDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  visaRequired?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaType?: string;

  @ApiPropertyOptional({ enum: VisaStatus })
  @IsOptional()
  @IsEnum(VisaStatus)
  visaStatus?: VisaStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  visaApplicationDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  visaApprovalDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  visaExpiryDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaDocumentUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  visaNotes?: string;
}
