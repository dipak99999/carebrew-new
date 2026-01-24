import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, IsOptional } from 'class-validator';

export class SendTestEmailDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsNotEmpty()
  @IsEmail()
  toEmail: string;

  @ApiPropertyOptional({ example: { providerName: 'Dr. Smith', approvalDate: '2024-01-15' } })
  @IsOptional()
  variables?: Record<string, any>;
}
