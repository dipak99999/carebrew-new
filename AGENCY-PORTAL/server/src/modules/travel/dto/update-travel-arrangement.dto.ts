import { PartialType } from '@nestjs/swagger';
import { CreateTravelArrangementDto } from './create-travel-arrangement.dto';

export class UpdateTravelArrangementDto extends PartialType(CreateTravelArrangementDto) {}
