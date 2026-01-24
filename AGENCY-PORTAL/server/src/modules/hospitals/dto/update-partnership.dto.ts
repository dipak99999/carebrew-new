import { PartialType } from '@nestjs/swagger';
import { CreatePartnershipDto } from './create-partnership.dto';
import { OmitType } from '@nestjs/swagger';

export class UpdatePartnershipDto extends PartialType(
  OmitType(CreatePartnershipDto, ['hospitalId'] as const),
) {}
