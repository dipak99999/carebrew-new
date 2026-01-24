import { IsEnum, IsUUID, IsOptional, IsArray, IsString, IsNumber } from 'class-validator';
import { AuditAction, AuditEntityType } from '../entities/audit-log.entity';

export class CreateAuditLogDto {
  @IsUUID()
  userId: string;

  @IsEnum(AuditAction)
  action: AuditAction;

  @IsEnum(AuditEntityType)
  entityType: AuditEntityType;

  @IsUUID()
  entityId: string;

  @IsOptional()
  @IsArray()
  changes?: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }>;

  @IsOptional()
  @IsString()
  ipAddress?: string;

  @IsOptional()
  @IsString()
  userAgent?: string;

  @IsOptional()
  @IsString()
  requestMethod?: string;

  @IsOptional()
  @IsString()
  requestUrl?: string;

  @IsOptional()
  @IsNumber()
  statusCode?: number;

  @IsOptional()
  @IsString()
  errorMessage?: string;
}
