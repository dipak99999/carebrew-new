import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class SendOtpDto {
  @ApiProperty({ example: 'admin@carebrew.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
