import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ChecklistItem } from '../entities/scheduled-treatment.entity';

export class UpdateChecklistDto {
  @ApiProperty({
    description: 'Updated checklist items',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        required: { type: 'boolean' },
        completed: { type: 'boolean' },
        completedAt: { type: 'string', format: 'date-time' },
        completedBy: { type: 'string' },
        category: {
          type: 'string',
          enum: ['medical', 'travel', 'financial', 'administrative'],
        },
      },
    },
  })
  @IsArray()
  checklist: ChecklistItem[];
}
