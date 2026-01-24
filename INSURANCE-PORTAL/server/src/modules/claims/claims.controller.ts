import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { ClaimsService } from './claims.service';
import { DocumentsService } from '../documents/documents.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { FilterClaimsDto } from './dto/filter-claims.dto';
import { VerifyClaimDto } from './dto/verify-claim.dto';
import { ApproveClaimDto } from './dto/approve-claim.dto';
import { RejectClaimDto } from './dto/reject-claim.dto';
import { AssignClaimDto } from './dto/assign-claim.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { DocumentType } from './entities/claim-document.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('claims')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Claims')
@ApiBearerAuth()
export class ClaimsController {
  constructor(
    private readonly claimsService: ClaimsService,
    private readonly documentsService: DocumentsService,
  ) {}

  @Post()
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Create a new claim' })
  @ApiResponse({
    status: 201,
    description: 'Claim created successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async create(
    @Body() createClaimDto: CreateClaimDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.claimsService.create(createClaimDto, userId);
  }

  @Get()
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get all claims with filters' })
  @ApiResponse({
    status: 200,
    description: 'List of claims retrieved successfully',
  })
  async findAll(@Query() filters: FilterClaimsDto) {
    return await this.claimsService.findAll(filters);
  }

  @Get(':id')
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get claim by ID' })
  @ApiResponse({
    status: 200,
    description: 'Claim retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.claimsService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Update claim' })
  @ApiResponse({
    status: 200,
    description: 'Claim updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateClaimDto: UpdateClaimDto,
  ) {
    return await this.claimsService.update(id, updateClaimDto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete claim' })
  @ApiResponse({
    status: 204,
    description: 'Claim deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.claimsService.remove(id);
  }

  // Workflow Endpoints

  @Post(':id/submit')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Submit claim for review' })
  @ApiResponse({
    status: 200,
    description: 'Claim submitted for review',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid claim status for submission',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async submit(@Param('id', ParseUUIDPipe) id: string) {
    return await this.claimsService.submit(id);
  }

  @Post(':id/verify')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Verify claim' })
  @ApiResponse({
    status: 200,
    description: 'Claim verified successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid claim status for verification',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async verify(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() verifyClaimDto: VerifyClaimDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.claimsService.verify(
      id,
      verifyClaimDto.notes,
      userId,
    );
  }

  @Post(':id/approve')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Approve claim' })
  @ApiResponse({
    status: 200,
    description: 'Claim approved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid claim status for approval or approved amount exceeds claimed amount',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() approveClaimDto: ApproveClaimDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.claimsService.approve(
      id,
      approveClaimDto.approvedAmount,
      approveClaimDto.notes,
      userId,
    );
  }

  @Post(':id/reject')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Reject claim' })
  @ApiResponse({
    status: 200,
    description: 'Claim rejected successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid claim status for rejection',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() rejectClaimDto: RejectClaimDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.claimsService.reject(
      id,
      rejectClaimDto.rejectionReason,
      userId,
    );
  }

  @Post(':id/assign')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Assign claim to reviewer' })
  @ApiResponse({
    status: 200,
    description: 'Claim assigned successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim or user not found',
  })
  async assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignClaimDto: AssignClaimDto,
  ) {
    return await this.claimsService.assign(id, assignClaimDto.assignedTo);
  }

  @Get(':id/timeline')
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get claim timeline' })
  @ApiResponse({
    status: 200,
    description: 'Claim timeline retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async getTimeline(@Param('id', ParseUUIDPipe) id: string) {
    return await this.claimsService.getTimeline(id);
  }

  // Document Endpoints

  @Post(':id/documents')
  @Roles('admin', 'claims_reviewer')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload document to claim' })
  @ApiBody({
    description: 'Document upload',
    type: UploadDocumentDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async uploadDocument(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType') documentType: DocumentType,
    @CurrentUser('id') userId: string,
  ) {
    // Verify claim exists
    await this.claimsService.findOne(id);

    return await this.documentsService.uploadDocument(
      file,
      id,
      documentType,
      userId,
    );
  }

  @Get(':id/documents')
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get all documents for a claim' })
  @ApiResponse({
    status: 200,
    description: 'Documents retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  async getDocuments(@Param('id', ParseUUIDPipe) id: string) {
    // Verify claim exists
    await this.claimsService.findOne(id);

    return await this.documentsService.getClaimDocuments(id);
  }

  @Delete('documents/:documentId')
  @Roles('admin', 'claims_reviewer')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete document' })
  @ApiResponse({
    status: 204,
    description: 'Document deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Document not found',
  })
  async deleteDocument(@Param('documentId', ParseUUIDPipe) documentId: string) {
    await this.documentsService.deleteDocument(documentId);
  }
}
