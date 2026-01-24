import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsBoolean, IsArray, IsString } from 'class-validator';

class NotificationChannelPreferences {
  @ApiProperty({ description: 'Enable in-app notifications', example: true })
  @IsBoolean()
  inApp: boolean;

  @ApiProperty({ description: 'Enable email notifications', example: true })
  @IsBoolean()
  email: boolean;

  @ApiProperty({ description: 'Enable SMS notifications', example: false })
  @IsBoolean()
  sms: boolean;

  @ApiProperty({ description: 'Enable push notifications', example: true })
  @IsBoolean()
  push: boolean;
}

class NotificationTypePreferences {
  @ApiProperty({
    description: 'Patient admission notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  patientAdmission?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Patient discharge notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  patientDischarge?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Treatment proposal notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  treatmentProposal?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Treatment update notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  treatmentUpdate?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Invoice generated notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  invoiceGenerated?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Payment received notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  paymentReceived?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Claim submitted notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  claimSubmitted?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Claim approved notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  claimApproved?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Claim rejected notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  claimRejected?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Document uploaded notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  documentUploaded?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Credential expiring notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  credentialExpiring?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Credential expired notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  credentialExpired?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Appointment reminder notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  appointmentReminder?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'Task assigned notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  taskAssigned?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'System alert notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  systemAlert?: NotificationChannelPreferences;

  @ApiProperty({
    description: 'System update notifications',
    type: NotificationChannelPreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  systemUpdate?: NotificationChannelPreferences;
}

export class UpdateNotificationPreferencesDto {
  @ApiProperty({
    description: 'Enable all notifications',
    example: true,
    required: false
  })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiProperty({
    description: 'Notification preferences by type',
    type: NotificationTypePreferences,
    required: false
  })
  @IsOptional()
  @IsObject()
  preferences?: NotificationTypePreferences;

  @ApiProperty({
    description: 'Quiet hours - notifications will not be sent during these hours',
    required: false,
    example: { start: '22:00', end: '08:00' }
  })
  @IsOptional()
  @IsObject()
  quietHours?: {
    enabled: boolean;
    start: string;
    end: string;
  };

  @ApiProperty({
    description: 'Digest settings - batch notifications',
    required: false,
    example: { enabled: true, frequency: 'daily', time: '09:00' }
  })
  @IsOptional()
  @IsObject()
  digest?: {
    enabled: boolean;
    frequency: 'daily' | 'weekly';
    time: string;
    days?: string[];
  };

  @ApiProperty({
    description: 'Notification priority filters - only receive notifications above this priority',
    required: false,
    example: 'medium'
  })
  @IsOptional()
  @IsString()
  minimumPriority?: 'low' | 'medium' | 'high' | 'urgent';

  @ApiProperty({
    description: 'Muted categories - categories of notifications to mute',
    required: false,
    type: [String],
    example: ['system']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mutedCategories?: string[];
}
