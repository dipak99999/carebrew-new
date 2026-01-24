import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ComplianceType } from '../entities/compliance-check.entity';

export class RunCheckDto {
  @ApiProperty({ enum: ComplianceType, example: ComplianceType.HIPAA })
  @IsEnum(ComplianceType)
  checkType: ComplianceType;
}
