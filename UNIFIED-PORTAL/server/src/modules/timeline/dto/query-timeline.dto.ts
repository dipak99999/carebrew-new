import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsEnum,
  IsString,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EventType, EventCategory } from '../entities/timeline-event.entity';

export class QueryTimelineDto {
  @ApiPropertyOptional({ description: 'Filter by case ID' })
  @IsOptional()
  @IsString()
  patientCaseId?: string;

  @ApiPropertyOptional({ enum: EventType })
  @IsOptional()
  @IsEnum(EventType)
  eventType?: EventType;

  @ApiPropertyOptional({ enum: EventCategory })
  @IsOptional()
  @IsEnum(EventCategory)
  eventCategory?: EventCategory;

  @ApiPropertyOptional({ description: 'Filter by actor type (doctor, patient, system, admin)' })
  @IsOptional()
  @IsString()
  actorType?: string;

  @ApiPropertyOptional({ description: 'Filter by visibility to patient' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isVisibleToPatient?: boolean;

  @ApiPropertyOptional({ description: 'Filter by visibility to doctor' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isVisibleToDoctor?: boolean;

  @ApiPropertyOptional({ description: 'Filter flagged events' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isFlagged?: boolean;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ default: 'createdAt', enum: ['createdAt', 'occurredAt'] })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ default: 'DESC', enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
