import {
  Controller,
  Get,
  Param,
  Query,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { TimelineService } from './timeline.service';
import { QueryTimelineDto } from './dto';

@ApiTags('Timeline')
@ApiBearerAuth()
@Controller('timeline')
export class TimelineController {
  constructor(private readonly timelineService: TimelineService) {}

  @Get()
  @ApiOperation({ summary: 'Get all timeline events with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Timeline events retrieved successfully' })
  findAll(@Query() query: QueryTimelineDto) {
    return this.timelineService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get timeline statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats(@Query('caseId') caseId?: string) {
    return this.timelineService.getTimelineStats(caseId);
  }

  @Get('case/:caseId')
  @ApiOperation({ summary: 'Get all timeline events for a specific case' })
  @ApiParam({ name: 'caseId', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Timeline events retrieved successfully' })
  getTimelineByCase(@Param('caseId') caseId: string) {
    return this.timelineService.getTimelineByCase(caseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a timeline event by ID' })
  @ApiParam({ name: 'id', description: 'Timeline event ID' })
  @ApiResponse({ status: 200, description: 'Timeline event retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Timeline event not found' })
  findOne(@Param('id') id: string) {
    return this.timelineService.findOne(id);
  }

  @Patch(':id/mark-viewed')
  @ApiOperation({ summary: 'Mark timeline event as viewed' })
  @ApiParam({ name: 'id', description: 'Timeline event ID' })
  @ApiResponse({ status: 200, description: 'Timeline event marked as viewed' })
  @ApiResponse({ status: 404, description: 'Timeline event not found' })
  markAsViewed(@Param('id') id: string) {
    return this.timelineService.markAsViewed(id);
  }
}
