import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { RemindersService } from './reminders.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { UpdateReminderDto } from './dto/update-reminder.dto';
import { ReminderType } from './entities/reminder.entity';

@ApiTags('Reminders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reminders')
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new reminder' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() createReminderDto: CreateReminderDto,
  ) {
    return this.remindersService.create(userId, createReminderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reminders for the current user' })
  @ApiQuery({ name: 'type', required: false, enum: ReminderType })
  async findAll(
    @CurrentUser('id') userId: string,
    @Query('type') type?: ReminderType,
  ) {
    if (type) {
      return this.remindersService.findByType(userId, type);
    }
    return this.remindersService.findAll(userId);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming reminders' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getUpcoming(
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.remindersService.getUpcomingReminders(userId, limit || 5);
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Get reminder preferences' })
  async getPreferences(@CurrentUser('id') userId: string) {
    return this.remindersService.getReminderPreferences(userId);
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update reminder preferences' })
  async updatePreferences(
    @CurrentUser('id') userId: string,
    @Body() preferences: { appointments?: boolean; medications?: boolean },
  ) {
    await this.remindersService.updateReminderPreferences(userId, preferences);
    return { message: 'Preferences updated successfully' };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific reminder by ID' })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.remindersService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a reminder by ID' })
  async update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateReminderDto: UpdateReminderDto,
  ) {
    return this.remindersService.update(userId, id, updateReminderDto);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle a reminder on/off' })
  async toggle(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.remindersService.toggleReminder(userId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a reminder by ID' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.remindersService.remove(userId, id);
    return { message: 'Reminder deleted successfully' };
  }
}
