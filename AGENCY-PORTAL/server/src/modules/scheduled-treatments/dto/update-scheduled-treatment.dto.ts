import { PartialType } from '@nestjs/swagger';
import { CreateScheduledTreatmentDto } from './create-scheduled-treatment.dto';

export class UpdateScheduledTreatmentDto extends PartialType(
  CreateScheduledTreatmentDto,
) {}
