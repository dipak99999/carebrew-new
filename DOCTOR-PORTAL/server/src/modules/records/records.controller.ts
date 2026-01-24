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
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { RecordsService } from './records.service';
import {
  CreateRecordDto,
  UpdateRecordDto,
  VerifyRecordDto,
  QueryRecordsDto,
  RequestAdditionalRecordsDto,
} from './dto';
import { CurrentDoctor } from '@/common/decorators/current-doctor.decorator';

@ApiTags('Records')
@ApiBearerAuth()
@Controller('records')
export class RecordsController {
  constructor(private readonly recordsService: RecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new patient record' })
  @ApiResponse({ status: 201, description: 'Record created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(
    @Body() createRecordDto: CreateRecordDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.recordsService.create(createRecordDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all records with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Records retrieved successfully' })
  findAll(@Query() query: QueryRecordsDto) {
    return this.recordsService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get record statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats(@Query('caseId') caseId?: string) {
    return this.recordsService.getRecordStats(caseId);
  }

  @Get('case/:caseId')
  @ApiOperation({ summary: 'Get all records for a specific case' })
  @ApiParam({ name: 'caseId', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Records retrieved successfully' })
  getRecordsByCase(@Param('caseId') caseId: string) {
    return this.recordsService.getRecordsByCase(caseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a record by ID' })
  @ApiParam({ name: 'id', description: 'Record ID' })
  @ApiResponse({ status: 200, description: 'Record retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Record not found' })
  findOne(@Param('id') id: string) {
    return this.recordsService.findOne(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download a record' })
  @ApiParam({ name: 'id', description: 'Record ID' })
  @ApiResponse({ status: 200, description: 'Record download initiated' })
  @ApiResponse({ status: 404, description: 'Record not found' })
  download(@Param('id') id: string) {
    return this.recordsService.download(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a record' })
  @ApiParam({ name: 'id', description: 'Record ID' })
  @ApiResponse({ status: 200, description: 'Record updated successfully' })
  @ApiResponse({ status: 404, description: 'Record not found' })
  update(
    @Param('id') id: string,
    @Body() updateRecordDto: UpdateRecordDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.recordsService.update(id, updateRecordDto, doctorId);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: 'Verify or reject a record' })
  @ApiParam({ name: 'id', description: 'Record ID' })
  @ApiResponse({ status: 200, description: 'Record verification updated successfully' })
  @ApiResponse({ status: 404, description: 'Record not found' })
  verify(
    @Param('id') id: string,
    @Body() verifyRecordDto: VerifyRecordDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.recordsService.verify(id, verifyRecordDto, doctorId);
  }

  @Post(':id/blockchain')
  @ApiOperation({ summary: 'Anchor record to blockchain' })
  @ApiParam({ name: 'id', description: 'Record ID' })
  @ApiBody({ schema: { properties: { blockchainHash: { type: 'string' } } } })
  @ApiResponse({ status: 200, description: 'Record anchored to blockchain successfully' })
  @ApiResponse({ status: 404, description: 'Record not found' })
  anchorToBlockchain(
    @Param('id') id: string,
    @Body('blockchainHash') blockchainHash: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.recordsService.anchorToBlockchain(id, blockchainHash, doctorId);
  }

  @Post('request-additional')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request additional records from patient' })
  @ApiResponse({ status: 200, description: 'Request sent successfully' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  requestAdditionalRecords(
    @Body() requestDto: RequestAdditionalRecordsDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.recordsService.requestAdditionalRecords(requestDto, doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a record (soft delete)' })
  @ApiParam({ name: 'id', description: 'Record ID' })
  @ApiResponse({ status: 204, description: 'Record deleted successfully' })
  @ApiResponse({ status: 404, description: 'Record not found' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.recordsService.remove(id, doctorId);
  }
}
