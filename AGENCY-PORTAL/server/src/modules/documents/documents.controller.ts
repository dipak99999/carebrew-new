import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { QueryDocumentsDto } from './dto/query-documents.dto';
import { ShareDocumentDto } from './dto/share-document.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new document' })
  @ApiResponse({ status: 201, description: 'Document created successfully' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  create(
    @Body() createDocumentDto: CreateDocumentDto,
    @CurrentAgency() agencyId: string,
    @CurrentUser() user: any,
  ) {
    return this.documentsService.create(createDocumentDto, agencyId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all documents with filters' })
  @ApiResponse({ status: 200, description: 'Documents retrieved successfully' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  findAll(@Query() queryDto: QueryDocumentsDto, @CurrentAgency() agencyId: string) {
    return this.documentsService.findAll(queryDto, agencyId);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get all documents for a patient' })
  @ApiResponse({ status: 200, description: 'Patient documents retrieved successfully' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  getByPatient(
    @Param('patientId') patientId: string,
    @CurrentAgency() agencyId: string,
  ) {
    return this.documentsService.getByPatient(patientId, agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document by ID' })
  @ApiResponse({ status: 200, description: 'Document retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  findOne(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.documentsService.findOne(id, agencyId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a document' })
  @ApiResponse({ status: 200, description: 'Document updated successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  update(
    @Param('id') id: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.documentsService.update(id, updateDocumentDto, agencyId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document' })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  remove(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.documentsService.remove(id, agencyId);
  }

  @Post(':id/share')
  @ApiOperation({ summary: 'Share document with team members' })
  @ApiResponse({ status: 200, description: 'Document shared successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  share(
    @Param('id') id: string,
    @Body() shareDocumentDto: ShareDocumentDto,
    @CurrentAgency() agencyId: string,
    @CurrentUser() user: any,
  ) {
    return this.documentsService.share(
      id,
      shareDocumentDto.teamMemberIds,
      agencyId,
      user.id,
    );
  }
}
