import { PartialType } from '@nestjs/swagger';
import { CreateTreatmentRequestDto } from './create-treatment-request.dto';

export class UpdateTreatmentRequestDto extends PartialType(CreateTreatmentRequestDto) {}
