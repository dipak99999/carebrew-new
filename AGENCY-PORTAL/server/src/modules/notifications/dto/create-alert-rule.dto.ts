import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsObject, IsArray, IsOptional, IsNumber } from 'class-validator';
import { AlertRuleType } from '../entities/alert-rule.entity';

export class CreateAlertRuleDto {
  @ApiProperty()
  @IsString()
  ruleName: string;

  @ApiProperty({ enum: AlertRuleType })
  @IsEnum(AlertRuleType)
  ruleType: AlertRuleType;

  @ApiProperty()
  @IsObject()
  triggerCondition: {
    field: string;
    operator: string;
    value: any;
  };

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  triggerDays?: number;

  @ApiProperty({ type: [String] })
  @IsArray()
  notifyRoles: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  notifyUsers: string[];

  @ApiProperty()
  @IsString()
  messageTemplate: string;

  @ApiPropertyOptional({ enum: ['low', 'medium', 'high'] })
  @IsOptional()
  @IsString()
  priority?: string;
}
