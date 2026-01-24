import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePreferencesDto {
  @ApiPropertyOptional({
    example: true,
    description: 'Enable or disable email notifications',
  })
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'Enable or disable SMS notifications',
  })
  @IsOptional()
  @IsBoolean()
  smsNotifications?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'Enable or disable push notifications',
  })
  @IsOptional()
  @IsBoolean()
  pushNotifications?: boolean;

  @ApiPropertyOptional({
    example: 'America/New_York',
    description: 'Preferred timezone for scheduling',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @ApiPropertyOptional({
    example: 'en',
    description: 'Preferred language (ISO 639-1 code)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  preferredLanguage?: string;

  @ApiPropertyOptional({
    example: 'USD',
    description: 'Preferred currency code',
  })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({
    example: {
      newPatient: true,
      appointmentReminder: true,
      appointmentCancellation: true,
      newMessage: true,
      newReview: true,
    },
    description: 'Detailed notification preferences',
  })
  @IsOptional()
  notificationPreferences?: any;
}
