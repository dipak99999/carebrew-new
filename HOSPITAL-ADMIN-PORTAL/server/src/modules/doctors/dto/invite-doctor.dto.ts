import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InviteDoctorDto {
  @ApiProperty({
    description: 'First name of the doctor',
    example: 'Jane',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  firstName: string;

  @ApiProperty({
    description: 'Last name of the doctor',
    example: 'Smith',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  lastName: string;

  @ApiProperty({
    description: 'Email address of the doctor',
    example: 'doctor@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({
    description: 'Specialization of the doctor (optional)',
    example: 'Cardiology',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  specialization?: string;
}
