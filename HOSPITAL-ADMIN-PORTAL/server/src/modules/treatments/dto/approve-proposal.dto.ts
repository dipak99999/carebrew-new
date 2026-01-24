import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class ApproveProposalDto {
  @ApiPropertyOptional({
    description: 'Approval notes',
    example: 'Treatment plan approved. Patient meets all criteria.',
  })
  @IsString()
  @IsOptional()
  approvalNotes?: string;
}
