import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ShareDocumentDto {
  @ApiProperty({ type: [String], description: 'Array of team member UUIDs to share with' })
  @IsArray()
  @IsUUID('4', { each: true })
  teamMemberIds: string[];
}
