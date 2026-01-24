import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { ContentService } from './content.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';
import { CreateSpecialtyDto } from './dto/create-specialty.dto';
import { UpdateSpecialtyDto } from './dto/update-specialty.dto';
import { CreateAccreditationDto } from './dto/create-accreditation.dto';
import { UpdateAccreditationDto } from './dto/update-accreditation.dto';

@ApiTags('Content Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  // ============ SPECIALTIES ============

  @Get('specialties')
  @ApiOperation({ summary: 'Get all specialties' })
  @ApiResponse({ status: 200, description: 'List of specialties' })
  async findAllSpecialties(@CurrentAdmin('id') adminId: string) {
    return this.contentService.findAllSpecialties(adminId);
  }

  @Get('specialties/active')
  @ApiOperation({ summary: 'Get active specialties only' })
  @ApiResponse({ status: 200, description: 'List of active specialties' })
  async findActiveSpecialties(@CurrentAdmin('id') adminId: string) {
    return this.contentService.findActiveSpecialties(adminId);
  }

  @Get('specialties/:id')
  @ApiOperation({ summary: 'Get specialty by ID' })
  @ApiResponse({ status: 200, description: 'Specialty details' })
  @ApiResponse({ status: 404, description: 'Specialty not found' })
  async findOneSpecialty(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.findOneSpecialty(id, adminId);
  }

  @Post('specialties')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Create new specialty (Super Admin/Admin only)' })
  @ApiResponse({ status: 201, description: 'Specialty created successfully' })
  @ApiResponse({ status: 409, description: 'Specialty already exists' })
  async createSpecialty(
    @Body() createDto: CreateSpecialtyDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.createSpecialty(createDto, adminId);
  }

  @Put('specialties/:id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Update specialty (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Specialty updated successfully' })
  @ApiResponse({ status: 404, description: 'Specialty not found' })
  async updateSpecialty(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateSpecialtyDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.updateSpecialty(id, updateDto, adminId);
  }

  @Delete('specialties/:id')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete specialty (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Specialty deleted successfully' })
  @ApiResponse({ status: 404, description: 'Specialty not found' })
  async deleteSpecialty(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.deleteSpecialty(id, adminId);
  }

  // ============ ACCREDITATIONS ============

  @Get('accreditations')
  @ApiOperation({ summary: 'Get all accreditations' })
  @ApiResponse({ status: 200, description: 'List of accreditations' })
  async findAllAccreditations(@CurrentAdmin('id') adminId: string) {
    return this.contentService.findAllAccreditations(adminId);
  }

  @Get('accreditations/active')
  @ApiOperation({ summary: 'Get active accreditations only' })
  @ApiResponse({ status: 200, description: 'List of active accreditations' })
  async findActiveAccreditations(@CurrentAdmin('id') adminId: string) {
    return this.contentService.findActiveAccreditations(adminId);
  }

  @Get('accreditations/:id')
  @ApiOperation({ summary: 'Get accreditation by ID' })
  @ApiResponse({ status: 200, description: 'Accreditation details' })
  @ApiResponse({ status: 404, description: 'Accreditation not found' })
  async findOneAccreditation(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.findOneAccreditation(id, adminId);
  }

  @Post('accreditations')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Create new accreditation (Super Admin/Admin only)' })
  @ApiResponse({ status: 201, description: 'Accreditation created successfully' })
  @ApiResponse({ status: 409, description: 'Accreditation already exists' })
  async createAccreditation(
    @Body() createDto: CreateAccreditationDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.createAccreditation(createDto, adminId);
  }

  @Put('accreditations/:id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Update accreditation (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Accreditation updated successfully' })
  @ApiResponse({ status: 404, description: 'Accreditation not found' })
  async updateAccreditation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateAccreditationDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.updateAccreditation(id, updateDto, adminId);
  }

  @Delete('accreditations/:id')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete accreditation (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Accreditation deleted successfully' })
  @ApiResponse({ status: 404, description: 'Accreditation not found' })
  async deleteAccreditation(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.contentService.deleteAccreditation(id, adminId);
  }
}
