import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsBoolean, IsString, IsUrl } from 'class-validator';

class EmailIntegrationDto {
  @ApiProperty({ description: 'Enable email integration', example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ description: 'Email provider', example: 'sendgrid' })
  @IsString()
  provider: string;

  @ApiProperty({ description: 'API key', example: 'SG.xxx' })
  @IsString()
  apiKey: string;

  @ApiProperty({ description: 'From email address', example: 'noreply@hospital.com' })
  @IsString()
  fromEmail: string;

  @ApiProperty({ description: 'From name', example: 'General Hospital' })
  @IsString()
  fromName: string;
}

class SmsIntegrationDto {
  @ApiProperty({ description: 'Enable SMS integration', example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ description: 'SMS provider', example: 'twilio' })
  @IsString()
  provider: string;

  @ApiProperty({ description: 'Account SID', example: 'ACxxx' })
  @IsString()
  accountSid: string;

  @ApiProperty({ description: 'Auth token', example: 'xxx' })
  @IsString()
  authToken: string;

  @ApiProperty({ description: 'From phone number', example: '+15551234567' })
  @IsString()
  fromNumber: string;
}

class PaymentGatewayDto {
  @ApiProperty({ description: 'Enable payment gateway', example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ description: 'Payment provider', example: 'stripe' })
  @IsString()
  provider: string;

  @ApiProperty({ description: 'Publishable key', example: 'pk_test_xxx' })
  @IsString()
  publishableKey: string;

  @ApiProperty({ description: 'Secret key', example: 'sk_test_xxx' })
  @IsString()
  secretKey: string;

  @ApiProperty({ description: 'Webhook secret', required: false })
  @IsOptional()
  @IsString()
  webhookSecret?: string;
}

class EhrIntegrationDto {
  @ApiProperty({ description: 'Enable EHR integration', example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ description: 'EHR system name', example: 'Epic' })
  @IsString()
  system: string;

  @ApiProperty({ description: 'API endpoint URL', example: 'https://fhir.epic.com' })
  @IsUrl()
  apiUrl: string;

  @ApiProperty({ description: 'Client ID', example: 'xxx' })
  @IsString()
  clientId: string;

  @ApiProperty({ description: 'Client secret', example: 'xxx' })
  @IsString()
  clientSecret: string;

  @ApiProperty({ description: 'FHIR version', example: 'R4' })
  @IsString()
  fhirVersion: string;
}

class LabIntegrationDto {
  @ApiProperty({ description: 'Enable lab integration', example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ description: 'Lab system name', example: 'LabCorp' })
  @IsString()
  system: string;

  @ApiProperty({ description: 'API endpoint URL', example: 'https://api.labcorp.com' })
  @IsUrl()
  apiUrl: string;

  @ApiProperty({ description: 'API key', example: 'xxx' })
  @IsString()
  apiKey: string;

  @ApiProperty({ description: 'Facility ID', example: 'FAC-12345' })
  @IsString()
  facilityId: string;
}

class InsuranceIntegrationDto {
  @ApiProperty({ description: 'Enable insurance verification', example: true })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({ description: 'Insurance provider API', example: 'Availity' })
  @IsString()
  provider: string;

  @ApiProperty({ description: 'API endpoint URL', example: 'https://api.availity.com' })
  @IsUrl()
  apiUrl: string;

  @ApiProperty({ description: 'Client ID', example: 'xxx' })
  @IsString()
  clientId: string;

  @ApiProperty({ description: 'Client secret', example: 'xxx' })
  @IsString()
  clientSecret: string;
}

export class UpdateIntegrationsDto {
  @ApiProperty({
    description: 'Email integration settings',
    type: EmailIntegrationDto,
    required: false
  })
  @IsOptional()
  @IsObject()
  email?: EmailIntegrationDto;

  @ApiProperty({
    description: 'SMS integration settings',
    type: SmsIntegrationDto,
    required: false
  })
  @IsOptional()
  @IsObject()
  sms?: SmsIntegrationDto;

  @ApiProperty({
    description: 'Payment gateway settings',
    type: PaymentGatewayDto,
    required: false
  })
  @IsOptional()
  @IsObject()
  paymentGateway?: PaymentGatewayDto;

  @ApiProperty({
    description: 'EHR integration settings',
    type: EhrIntegrationDto,
    required: false
  })
  @IsOptional()
  @IsObject()
  ehr?: EhrIntegrationDto;

  @ApiProperty({
    description: 'Lab integration settings',
    type: LabIntegrationDto,
    required: false
  })
  @IsOptional()
  @IsObject()
  lab?: LabIntegrationDto;

  @ApiProperty({
    description: 'Insurance integration settings',
    type: InsuranceIntegrationDto,
    required: false
  })
  @IsOptional()
  @IsObject()
  insurance?: InsuranceIntegrationDto;

  @ApiProperty({
    description: 'Custom integrations',
    required: false,
    example: { customApi: { enabled: true, apiUrl: 'https://api.custom.com' } }
  })
  @IsOptional()
  @IsObject()
  custom?: {
    [key: string]: any;
  };
}
