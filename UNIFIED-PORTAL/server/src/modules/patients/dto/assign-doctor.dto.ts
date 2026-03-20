import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsString, IsOptional } from 'class-validator';

export class AssignDoctorDto {
  @ApiProperty({
    description: 'Doctor ID to assign to the patient',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsUUID()
  doctorId: string;

  @ApiPropertyOptional({
    description: 'Notes about the assignment',
    example: 'Assigned to Dr. Smith for specialized care'
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AssignNurseDto {
  @ApiProperty({
    description: 'Nurse ID to assign to the patient',
    example: '123e4567-e89b-12d3-a456-426614174001'
  })
  @IsUUID()
  nurseId: string;

  @ApiPropertyOptional({
    description: 'Notes about the assignment',
    example: 'Assigned to Nurse Johnson for primary care'
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
