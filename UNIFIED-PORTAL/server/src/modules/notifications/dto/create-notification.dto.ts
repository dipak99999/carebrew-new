import { ApiProperty } from '@nestjs/swagger';
import {
  IsUUID,
  IsEnum,
  IsString,
  IsOptional,
  IsArray,
  IsObject,
  IsDateString,
  Length,
} from 'class-validator';
import {
  NotificationType,
  NotificationPriority,
  NotificationCategory,
  DeliveryChannel,
  EntityType,
} from '../entities/notification.entity';

export class CreateNotificationDto {
  @ApiProperty({
    description: 'User ID to receive the notification',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'Notification type',
    enum: NotificationType,
    example: NotificationType.TREATMENT_PROPOSAL,
  })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({
    description: 'Notification title',
    example: 'New Treatment Proposal',
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  @Length(1, 255)
  title: string;

  @ApiProperty({
    description: 'Notification message',
    example: 'A new treatment proposal has been created for patient John Doe',
  })
  @IsString()
  message: string;

  @ApiProperty({
    description: 'Notification priority',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority;

  @ApiProperty({
    description: 'Notification category',
    enum: NotificationCategory,
    default: NotificationCategory.OTHER,
    required: false,
  })
  @IsOptional()
  @IsEnum(NotificationCategory)
  category?: NotificationCategory;

  @ApiProperty({
    description: 'Action URL to navigate when clicked',
    example: '/treatments/123',
    required: false,
  })
  @IsOptional()
  @IsString()
  actionUrl?: string;

  @ApiProperty({
    description: 'Action button label',
    example: 'View Treatment',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  actionLabel?: string;

  @ApiProperty({
    description: 'Related entity type',
    enum: EntityType,
    required: false,
  })
  @IsOptional()
  @IsEnum(EntityType)
  entityType?: EntityType;

  @ApiProperty({
    description: 'Related entity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  entityId?: string;

  @ApiProperty({
    description: 'Delivery channels',
    enum: DeliveryChannel,
    isArray: true,
    example: [DeliveryChannel.IN_APP, DeliveryChannel.EMAIL],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(DeliveryChannel, { each: true })
  channels?: DeliveryChannel[];

  @ApiProperty({
    description: 'Additional metadata',
    required: false,
    example: { department: 'Cardiology', doctorName: 'Dr. Smith' },
  })
  @IsOptional()
  @IsObject()
  metadata?: {
    [key: string]: any;
  };

  @ApiProperty({
    description: 'Notification expiry date',
    example: '2024-12-31T23:59:59Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
