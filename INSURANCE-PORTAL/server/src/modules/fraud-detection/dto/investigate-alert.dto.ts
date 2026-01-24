import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InvestigateAlertDto {
  @ApiProperty({
    description: 'Investigation notes',
    example: 'Starting investigation on suspicious billing pattern',
    minLength: 10,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  notes: string;
}
