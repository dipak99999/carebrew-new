import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DenyPreAuthDto {
  @ApiProperty({ type: 'string' })
  @IsNotEmpty()
  @IsString()
  denialReason: string;
}
