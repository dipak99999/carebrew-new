import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({
    example: 'staff@hospital.com',
    description: 'Email address to send password reset OTP',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
