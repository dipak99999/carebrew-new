import { IsString, IsOptional, IsArray, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SmokingStatus {
  NEVER = 'never',
  FORMER = 'former',
  CURRENT = 'current',
}

export enum AlcoholConsumption {
  NONE = 'none',
  OCCASIONAL = 'occasional',
  MODERATE = 'moderate',
  HEAVY = 'heavy',
}

export enum ExerciseFrequency {
  NONE = 'none',
  RARELY = 'rarely',
  SOMETIMES = 'sometimes',
  OFTEN = 'often',
  DAILY = 'daily',
}

export class UpdateMedicalProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bloodType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(50)
  @Max(300)
  height?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(500)
  weight?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  chronicConditions?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  currentMedications?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  pastSurgeries?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  familyMedicalHistory?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(SmokingStatus)
  smokingStatus?: SmokingStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(AlcoholConsumption)
  alcoholConsumption?: AlcoholConsumption;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(ExerciseFrequency)
  exerciseFrequency?: ExerciseFrequency;
}
