import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsObject, IsBoolean } from 'class-validator';

export class UpdatePreferencesDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  notificationSettings?: {
    emailNotifications?: boolean;
    pushNotifications?: boolean;
    smsNotifications?: boolean;
    notifyOnPatientUpdate?: boolean;
    notifyOnPaymentReceived?: boolean;
    notifyOnCommissionReady?: boolean;
    notifyOnVisaExpiry?: boolean;
  };

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  defaultSettings?: {
    defaultCommissionRate?: number;
    defaultPaymentTerms?: string;
    defaultInvoiceDueDays?: number;
    autoApproveProposals?: boolean;
    requireManagerApproval?: boolean;
  };

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  displaySettings?: {
    dateFormat?: string;
    timeFormat?: string;
    numberFormat?: string;
    compactView?: boolean;
  };
}
