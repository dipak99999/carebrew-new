import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectClaimDto {
  @ApiProperty({
    example: 'Insufficient documentation provided for the claimed procedure',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  rejectionReason: string;
}
