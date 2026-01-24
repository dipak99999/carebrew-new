import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TeamMembersService } from './team-members.service';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Team Members')
@ApiBearerAuth()
@Controller('team-members')
export class TeamMembersController {
  constructor(private readonly teamMembersService: TeamMembersService) {}

  @Post()
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Add new team member (Owner only)' })
  @ApiResponse({ status: 201, description: 'Team member created successfully' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  @ApiResponse({ status: 403, description: 'Forbidden - Owner role required' })
  async create(
    @CurrentAgency() agencyId: string,
    @Body() createTeamMemberDto: CreateTeamMemberDto,
  ) {
    return this.teamMembersService.create(agencyId, createTeamMemberDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all team members' })
  @ApiResponse({ status: 200, description: 'Team members retrieved successfully' })
  async findAll(@CurrentAgency() agencyId: string) {
    return this.teamMembersService.findAll(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get team member details' })
  @ApiResponse({ status: 200, description: 'Team member retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Team member not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.teamMembersService.findOne(agencyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update team member' })
  @ApiResponse({ status: 200, description: 'Team member updated successfully' })
  @ApiResponse({ status: 404, description: 'Team member not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateTeamMemberDto: UpdateTeamMemberDto,
  ) {
    return this.teamMembersService.update(
      agencyId,
      id,
      user.id,
      user.role,
      updateTeamMemberDto,
    );
  }

  @Delete(':id')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Remove team member (Owner only)' })
  @ApiResponse({ status: 200, description: 'Team member removed successfully' })
  @ApiResponse({ status: 404, description: 'Team member not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async remove(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    await this.teamMembersService.remove(agencyId, id, user.id);
    return { message: 'Team member removed successfully' };
  }

  @Patch(':id/status')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Toggle team member status' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async toggleStatus(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.teamMembersService.toggleStatus(agencyId, id, user.id);
  }

  @Patch(':id/role')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Update team member role (Owner only)' })
  @ApiResponse({ status: 200, description: 'Role updated successfully' })
  async updateRole(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body('role') role: Role,
  ) {
    return this.teamMembersService.updateRole(agencyId, id, user.id, role);
  }
}
