import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateAgencySettingsDto } from './dto/update-agency-settings.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Settings')
@ApiBearerAuth()
@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('agency')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Get agency settings' })
  @ApiResponse({ status: 200, description: 'Agency settings retrieved successfully' })
  async getAgencySettings(@CurrentAgency() agencyId: string) {
    return this.settingsService.getAgencySettings(agencyId);
  }

  @Patch('agency')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Update agency settings' })
  @ApiResponse({ status: 200, description: 'Agency settings updated successfully' })
  async updateAgencySettings(
    @CurrentAgency() agencyId: string,
    @Body() updateAgencySettingsDto: UpdateAgencySettingsDto,
  ) {
    return this.settingsService.updateAgencySettings(agencyId, updateAgencySettingsDto);
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Get user preferences' })
  @ApiResponse({ status: 200, description: 'Preferences retrieved successfully' })
  async getPreferences(@CurrentAgency() agencyId: string) {
    return this.settingsService.getPreferences(agencyId);
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update user preferences' })
  @ApiResponse({ status: 200, description: 'Preferences updated successfully' })
  async updatePreferences(
    @CurrentAgency() agencyId: string,
    @Body() updatePreferencesDto: UpdatePreferencesDto,
  ) {
    return this.settingsService.updatePreferences(agencyId, updatePreferencesDto);
  }
}
