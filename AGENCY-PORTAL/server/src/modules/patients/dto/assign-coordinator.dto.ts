import { IsUUID, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignCoordinatorDto {
  @ApiProperty()
  @IsUUID()
  coordinatorId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  travelCoordinatorId?: string;
}
