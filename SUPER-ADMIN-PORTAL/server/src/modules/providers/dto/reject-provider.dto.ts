import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RejectProviderDto {
  @ApiProperty({ example: 'Invalid credentials - medical license expired' })
  @IsNotEmpty()
  @IsString()
  reason: string;

  @ApiProperty({ example: 'Additional verification documents required' })
  @IsString()
  notes?: string;
}
