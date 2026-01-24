import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class ConsultingDoctorDto {
  @ApiProperty({ description: 'Doctor ID' })
  @IsUUID()
  @IsNotEmpty()
  doctorId: string;

  @ApiProperty({ description: 'Doctor name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Specialization' })
  @IsString()
  @IsNotEmpty()
  specialization: string;
}

class AssignedNurseDto {
  @ApiProperty({ description: 'Nurse ID' })
  @IsUUID()
  @IsNotEmpty()
  nurseId: string;

  @ApiProperty({ description: 'Nurse name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Shift', example: 'morning' })
  @IsString()
  @IsNotEmpty()
  shift: string;
}

export class CreateTreatmentDto {
  @ApiProperty({ description: 'Patient ID', example: 'uuid' })
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({ description: 'Primary Doctor ID', example: 'uuid' })
  @IsUUID()
  @IsNotEmpty()
  doctorId: string;

  @ApiPropertyOptional({ description: 'Related Proposal ID', example: 'uuid' })
  @IsUUID()
  @IsOptional()
  proposalId?: string;

  @ApiProperty({ description: 'Treatment type', example: 'Surgical' })
  @IsString()
  @IsNotEmpty()
  treatmentType: string;

  @ApiProperty({
    description: 'Diagnosis',
    example: 'Coronary artery disease',
  })
  @IsString()
  @IsNotEmpty()
  diagnosis: string;

  @ApiProperty({
    description: 'Treatment plan',
    example: 'Complete coronary artery bypass grafting with post-operative care',
  })
  @IsString()
  @IsNotEmpty()
  treatmentPlan: string;

  @ApiProperty({
    description: 'Admission date and time',
    example: '2026-02-01T08:00:00Z',
  })
  @IsDateString()
  @IsNotEmpty()
  admissionDate: string;

  @ApiPropertyOptional({
    description: 'Treatment start date',
    example: '2026-02-02',
  })
  @IsDateString()
  @IsOptional()
  treatmentStartDate?: string;

  @ApiPropertyOptional({
    description: 'Expected discharge date',
    example: '2026-02-08',
  })
  @IsDateString()
  @IsOptional()
  expectedDischargeDate?: string;

  @ApiPropertyOptional({ description: 'Room number', example: '301A' })
  @IsString()
  @IsOptional()
  roomNumber?: string;

  @ApiPropertyOptional({ description: 'Bed number', example: 'B2' })
  @IsString()
  @IsOptional()
  bedNumber?: string;

  @ApiPropertyOptional({ description: 'Ward', example: 'Cardiac Care Unit' })
  @IsString()
  @IsOptional()
  ward?: string;

  @ApiPropertyOptional({
    description: 'Consulting doctors',
    type: [ConsultingDoctorDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConsultingDoctorDto)
  @IsOptional()
  consultingDoctors?: ConsultingDoctorDto[];

  @ApiPropertyOptional({
    description: 'Assigned nurses',
    type: [AssignedNurseDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssignedNurseDto)
  @IsOptional()
  assignedNurses?: AssignedNurseDto[];

  @ApiPropertyOptional({ description: 'Clinical notes' })
  @IsString()
  @IsOptional()
  clinicalNotes?: string;

  @ApiPropertyOptional({ description: 'Internal notes' })
  @IsString()
  @IsOptional()
  internalNotes?: string;
}
