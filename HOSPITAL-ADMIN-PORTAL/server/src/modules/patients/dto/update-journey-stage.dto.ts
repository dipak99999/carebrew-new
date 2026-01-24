import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsOptional, IsObject, IsUUID } from 'class-validator';
import { JourneyStage, TriggerType, AssociatedEntityType } from '../entities/patient-journey-stage.entity';

export class UpdateJourneyStageDto {
  @ApiProperty({
    description: 'New journey stage',
    enum: JourneyStage,
    example: JourneyStage.CONSULTATION_SCHEDULED
  })
  @IsEnum(JourneyStage)
  stage: JourneyStage;

  @ApiPropertyOptional({
    description: 'Notes about the stage transition',
    example: 'Patient scheduled for consultation on Monday'
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata for the stage',
    example: { appointmentId: '123', scheduledFor: '2024-01-15T10:00:00Z' }
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Type of trigger that caused the stage change',
    enum: TriggerType,
    example: TriggerType.MANUAL,
    default: TriggerType.MANUAL
  })
  @IsOptional()
  @IsEnum(TriggerType)
  triggerType?: TriggerType;

  @ApiPropertyOptional({
    description: 'Associated entity type',
    enum: AssociatedEntityType,
    example: AssociatedEntityType.APPOINTMENT
  })
  @IsOptional()
  @IsEnum(AssociatedEntityType)
  associatedEntityType?: AssociatedEntityType;

  @ApiPropertyOptional({
    description: 'Associated entity ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsOptional()
  @IsUUID()
  associatedEntityId?: string;
}
