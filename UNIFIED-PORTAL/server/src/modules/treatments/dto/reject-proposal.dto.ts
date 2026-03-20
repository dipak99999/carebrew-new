import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class RejectProposalDto {
  @ApiProperty({
    description: 'Reason for rejection',
    example: 'Patient does not meet the medical criteria for this procedure.',
  })
  @IsString()
  @IsNotEmpty()
  rejectionReason: string;
}
