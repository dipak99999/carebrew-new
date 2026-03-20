import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ClinicalNotesService } from './clinical-notes.service';
import {
  CreateClinicalNoteDto,
  UpdateClinicalNoteDto,
  QueryClinicalNotesDto,
} from './dto';
import { CurrentDoctor } from '../../common/decorators/current-doctor.decorator';

@ApiTags('Clinical Notes')
@ApiBearerAuth()
@Controller('clinical-notes')
export class ClinicalNotesController {
  constructor(private readonly clinicalNotesService: ClinicalNotesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new clinical note' })
  @ApiResponse({ status: 201, description: 'Clinical note created successfully' })
  create(
    @Body() createNoteDto: CreateClinicalNoteDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.clinicalNotesService.create(createNoteDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all clinical notes with filters' })
  @ApiResponse({ status: 200, description: 'Clinical notes retrieved successfully' })
  findAll(@Query() query: QueryClinicalNotesDto) {
    return this.clinicalNotesService.findAll(query);
  }

  @Get('case/:caseId')
  @ApiOperation({ summary: 'Get all clinical notes for a specific case' })
  @ApiParam({ name: 'caseId', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Clinical notes retrieved successfully' })
  getNotesByCase(@Param('caseId') caseId: string) {
    return this.clinicalNotesService.getNotesByCase(caseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a clinical note by ID' })
  @ApiParam({ name: 'id', description: 'Clinical note ID' })
  @ApiResponse({ status: 200, description: 'Clinical note retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Clinical note not found' })
  findOne(@Param('id') id: string) {
    return this.clinicalNotesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a clinical note' })
  @ApiParam({ name: 'id', description: 'Clinical note ID' })
  @ApiResponse({ status: 200, description: 'Clinical note updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateNoteDto: UpdateClinicalNoteDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.clinicalNotesService.update(id, updateNoteDto, doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a clinical note (soft delete)' })
  @ApiParam({ name: 'id', description: 'Clinical note ID' })
  @ApiResponse({ status: 204, description: 'Clinical note deleted successfully' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.clinicalNotesService.remove(id, doctorId);
  }
}
