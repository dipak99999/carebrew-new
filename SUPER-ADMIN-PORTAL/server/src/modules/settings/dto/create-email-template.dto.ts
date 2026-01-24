import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsArray } from 'class-validator';

export class CreateEmailTemplateDto {
  @ApiProperty({ example: 'PROVIDER_APPROVAL' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ example: 'Provider Approval Email' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Your Provider Account Has Been Approved' })
  @IsNotEmpty()
  @IsString()
  subject: string;

  @ApiProperty({ example: '<p>Dear {{providerName}},</p><p>Your account has been approved!</p>' })
  @IsNotEmpty()
  @IsString()
  body: string;

  @ApiPropertyOptional({ example: 'Provider' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: ['providerName', 'approvalDate'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  variables?: string[];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
