import { IsString, IsUUID, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuditAction } from '../entities/audit-log.entity';

export class CreateAuditLogDto {
  @ApiProperty({ example: 'claim' })
  @IsString()
  entityType: string;

  @ApiProperty()
  @IsUUID()
  entityId: string;

  @ApiProperty({ enum: AuditAction, example: AuditAction.CREATED })
  @IsEnum(AuditAction)
  action: AuditAction;

  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ example: { before: {}, after: {} } })
  @IsOptional()
  @IsObject()
  changes?: any;

  @ApiPropertyOptional({ example: '192.168.1.1' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ example: 'Mozilla/5.0...' })
  @IsOptional()
  @IsString()
  userAgent?: string;
}
