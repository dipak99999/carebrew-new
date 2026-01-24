import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class AddProgressNoteDto {
  @ApiProperty({
    description: 'Progress note',
    example: 'Patient showing good recovery. Vital signs stable. Pain managed with medication.',
  })
  @IsString()
  @IsNotEmpty()
  note: string;
}
