import { PartialType } from '@nestjs/swagger';
import { CreatePreAuthDto } from './create-pre-auth.dto';

export class UpdatePreAuthDto extends PartialType(CreatePreAuthDto) {}
