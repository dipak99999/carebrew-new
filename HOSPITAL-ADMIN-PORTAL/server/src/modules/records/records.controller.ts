import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  BadRequestException,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiConsumes,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { MedicalHistoryService } from './medical-history.service';
import { DocumentsService } from './documents.service';
import { CreateMedicalHistoryDto } from './dto/create-medical-history.dto';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { DocumentFilterDto } from './dto/document-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RecordType } from './entities/medical-history.entity';
import * as fs from 'fs';

@ApiTags('Records')
@ApiBearerAuth('JWT-auth')
@Controller('records')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RecordsController {
  constructor(
    private readonly medicalHistoryService: MedicalHistoryService,
    private readonly documentsService: DocumentsService,
  ) {}

  // ==================== MEDICAL HISTORY ENDPOINTS ====================

  @Post('medical-history')
  @RequirePermissions('records.create')
  @ApiOperation({ summary: 'Create a new medical history record' })
  async createMedicalHistory(
    @Body() createDto: CreateMedicalHistoryDto,
    @CurrentUser() user: any,
  ) {
    return this.medicalHistoryService.create(createDto, user.id);
  }

  @Get('medical-history')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get all medical history records' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async getAllMedicalHistory(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.medicalHistoryService.findAll(page, limit);
  }

  @Get('medical-history/:id')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get a medical history record by ID' })
  @ApiParam({ name: 'id', description: 'Medical history record ID' })
  async getMedicalHistory(@Param('id') id: string) {
    return this.medicalHistoryService.findOne(id);
  }

  @Get('patients/:patientId/medical-history')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get patient medical history' })
  @ApiParam({ name: 'patientId', description: 'Patient ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async getPatientMedicalHistory(
    @Param('patientId') patientId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.medicalHistoryService.getPatientHistory(patientId, page, limit);
  }

  @Get('patients/:patientId/medical-history/filter')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Filter patient medical history by type' })
  @ApiParam({ name: 'patientId', description: 'Patient ID' })
  @ApiQuery({
    name: 'recordType',
    required: true,
    enum: RecordType,
    description: 'Type of medical record',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async filterPatientMedicalHistory(
    @Param('patientId') patientId: string,
    @Query('recordType') recordType: RecordType,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.medicalHistoryService.filterByType(
      patientId,
      recordType,
      page,
      limit,
    );
  }

  @Get('patients/:patientId/statistics')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get patient medical history statistics' })
  @ApiParam({ name: 'patientId', description: 'Patient ID' })
  async getPatientStatistics(@Param('patientId') patientId: string) {
    return this.medicalHistoryService.getPatientStatistics(patientId);
  }

  @Put('medical-history/:id')
  @RequirePermissions('records.update')
  @ApiOperation({ summary: 'Update a medical history record' })
  @ApiParam({ name: 'id', description: 'Medical history record ID' })
  async updateMedicalHistory(
    @Param('id') id: string,
    @Body() updateDto: UpdateMedicalHistoryDto,
  ) {
    return this.medicalHistoryService.update(id, updateDto);
  }

  @Delete('medical-history/:id')
  @RequirePermissions('records.delete')
  @ApiOperation({ summary: 'Delete a medical history record' })
  @ApiParam({ name: 'id', description: 'Medical history record ID' })
  async deleteMedicalHistory(@Param('id') id: string) {
    await this.medicalHistoryService.remove(id);
    return { message: 'Medical history record deleted successfully' };
  }

  // ==================== DOCUMENT ENDPOINTS ====================

  @Post('documents/upload')
  @RequirePermissions('records.create')
  @ApiOperation({ summary: 'Upload a document' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        entityType: { type: 'string', example: 'patient' },
        entityId: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
        documentType: { type: 'string', example: 'medical_report' },
        category: { type: 'string', example: 'Radiology' },
        isSensitive: { type: 'boolean', example: false },
        description: { type: 'string', example: 'Chest X-ray' },
      },
      required: ['file', 'entityType', 'entityId', 'documentType'],
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadDocumentDto,
    @CurrentUser() user: any,
  ) {
    return this.documentsService.uploadDocument(file, uploadDto, user.id);
  }

  @Get('documents')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get all documents with optional filtering' })
  @ApiQuery({ name: 'entityType', required: false, type: String })
  @ApiQuery({ name: 'entityId', required: false, type: String })
  @ApiQuery({ name: 'documentType', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async getAllDocuments(
    @Query() filterDto: DocumentFilterDto,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.documentsService.findAll(filterDto, page, limit);
  }

  @Get('documents/:id')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get a document by ID' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  async getDocument(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Get('documents/entity/:entityType/:entityId')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get documents by entity' })
  @ApiParam({ name: 'entityType', description: 'Entity type (e.g., patient, treatment)' })
  @ApiParam({ name: 'entityId', description: 'Entity ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async getDocumentsByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.documentsService.getByEntity(entityType, entityId, page, limit);
  }

  @Get('documents/:id/download')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Download a document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  async downloadDocument(@Param('id') id: string, @Res() res: Response) {
    const { filePath, fileName, fileType } =
      await this.documentsService.getDocumentFile(id);

    res.setHeader('Content-Type', fileType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  }

  @Delete('documents/:id')
  @RequirePermissions('records.delete')
  @ApiOperation({ summary: 'Delete a document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  async deleteDocument(@Param('id') id: string) {
    await this.documentsService.remove(id);
    return { message: 'Document deleted successfully' };
  }

  @Put('documents/:id/archive')
  @RequirePermissions('records.update')
  @ApiOperation({ summary: 'Archive a document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  async archiveDocument(@Param('id') id: string) {
    return this.documentsService.archive(id);
  }

  @Get('documents/statistics')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get document statistics' })
  async getDocumentStatistics() {
    return this.documentsService.getStatistics();
  }

  // ==================== AUDIT TRAIL ENDPOINT ====================

  @Get('audit-trail')
  @RequirePermissions('records.read')
  @ApiOperation({ summary: 'Get audit trail for records' })
  @ApiQuery({ name: 'entityType', required: false, type: String })
  @ApiQuery({ name: 'entityId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  async getAuditTrail(
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    // This would integrate with an audit logging system
    // For now, return a placeholder response
    return {
      message: 'Audit trail functionality to be implemented',
      filters: { entityType, entityId, startDate, endDate },
    };
  }
}
