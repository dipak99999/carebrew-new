import { IsNotEmpty, IsString, IsBoolean, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResolveAlertDto {
  @ApiProperty({
    description: 'Resolution notes and final decision',
    example:
      'Investigated claim thoroughly. Confirmed as legitimate medical procedure with proper documentation.',
    minLength: 20,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(20)
  resolution: string;

  @ApiProperty({
    description: 'Whether the claim was confirmed as fraudulent',
    example: false,
  })
  @IsNotEmpty()
  @IsBoolean()
  isFraudulent: boolean;
}
