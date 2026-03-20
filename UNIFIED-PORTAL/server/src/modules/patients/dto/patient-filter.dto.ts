import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsEnum,
  IsUUID,
  IsString,
  IsDateString,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  PatientJourneyStage,
  PatientStatus,
  PatientPriority,
} from '../entities/patient.entity';

export class PatientFilterDto {
  @ApiPropertyOptional({
    description: 'Filter by current journey stage',
    enum: PatientJourneyStage,
    example: PatientJourneyStage.CONSULTATION_SCHEDULED
  })
  @IsOptional()
  @IsEnum(PatientJourneyStage)
  currentStage?: PatientJourneyStage;

  @ApiPropertyOptional({
    description: 'Filter by patient status',
    enum: PatientStatus,
    example: PatientStatus.ACTIVE
  })
  @IsOptional()
  @IsEnum(PatientStatus)
  status?: PatientStatus;

  @ApiPropertyOptional({
    description: 'Filter by priority level',
    enum: PatientPriority,
    example: PatientPriority.HIGH
  })
  @IsOptional()
  @IsEnum(PatientPriority)
  priority?: PatientPriority;

  @ApiPropertyOptional({
    description: 'Filter by assigned doctor ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsOptional()
  @IsUUID()
  assignedDoctorId?: string;

  @ApiPropertyOptional({
    description: 'Filter by assigned nurse ID',
    example: '123e4567-e89b-12d3-a456-426614174001'
  })
  @IsOptional()
  @IsUUID()
  assignedNurseId?: string;

  @ApiPropertyOptional({
    description: 'Filter by patient source',
    example: 'referral',
    enum: ['referral', 'walk-in', 'online', 'emergency']
  })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiPropertyOptional({
    description: 'Filter by acquisition channel',
    example: 'website',
    enum: ['website', 'mobile-app', 'phone', 'in-person']
  })
  @IsOptional()
  @IsString()
  channel?: string;

  @ApiPropertyOptional({
    description: 'Search across patient number, name, email, and phone',
    example: 'John Doe'
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by VIP status',
    example: false
  })
  @IsOptional()
  @Type(() => Boolean)
  isVip?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by first contact date (from)',
    example: '2024-01-01'
  })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({
    description: 'Filter by first contact date (to)',
    example: '2024-12-31'
  })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({
    description: 'Filter by minimum age',
    example: 18,
    minimum: 0,
    maximum: 150
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(150)
  ageMin?: number;

  @ApiPropertyOptional({
    description: 'Filter by maximum age',
    example: 65,
    minimum: 0,
    maximum: 150
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(150)
  ageMax?: number;

  @ApiPropertyOptional({
    description: 'Filter by gender',
    example: 'male'
  })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    default: 1,
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    default: 10,
    minimum: 1,
    maximum: 100
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'createdAt',
    enum: [
      'createdAt',
      'firstName',
      'lastName',
      'patientNumber',
      'firstContactDate',
      'lastContactDate',
      'age'
    ]
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'DESC',
    enum: ['ASC', 'DESC']
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
