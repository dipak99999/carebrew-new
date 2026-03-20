import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Patch,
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
import { MessagesService } from './messages.service';
import {
  CreateConversationDto,
  SendMessageDto,
  QueryMessagesDto,
  QueryConversationsDto,
} from './dto';
import { CurrentDoctor } from '../../common/decorators/current-doctor.decorator';

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // Conversations
  @Post('conversations')
  @ApiOperation({ summary: 'Create a new conversation' })
  @ApiResponse({ status: 201, description: 'Conversation created successfully' })
  createConversation(
    @Body() createConversationDto: CreateConversationDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.createConversation(createConversationDto, doctorId);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get all conversations' })
  @ApiResponse({ status: 200, description: 'Conversations retrieved successfully' })
  getConversations(
    @Query() query: QueryConversationsDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.getConversations(query, doctorId);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get a conversation by ID' })
  @ApiParam({ name: 'id', description: 'Conversation ID' })
  @ApiResponse({ status: 200, description: 'Conversation retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  getConversation(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.getConversation(id, doctorId);
  }

  @Patch('conversations/:id/archive')
  @ApiOperation({ summary: 'Archive a conversation' })
  @ApiParam({ name: 'id', description: 'Conversation ID' })
  @ApiResponse({ status: 200, description: 'Conversation archived successfully' })
  archiveConversation(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.archiveConversation(id, doctorId);
  }

  @Patch('conversations/:id/close')
  @ApiOperation({ summary: 'Close a conversation' })
  @ApiParam({ name: 'id', description: 'Conversation ID' })
  @ApiResponse({ status: 200, description: 'Conversation closed successfully' })
  closeConversation(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.closeConversation(id, reason, doctorId);
  }

  // Messages
  @Post()
  @ApiOperation({ summary: 'Send a message' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  sendMessage(
    @Body() sendMessageDto: SendMessageDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.sendMessage(sendMessageDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get messages' })
  @ApiResponse({ status: 200, description: 'Messages retrieved successfully' })
  getMessages(
    @Query() query: QueryMessagesDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.getMessages(query, doctorId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a message as read' })
  @ApiParam({ name: 'id', description: 'Message ID' })
  @ApiResponse({ status: 200, description: 'Message marked as read' })
  markAsRead(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.markAsRead(id, doctorId);
  }

  @Patch('conversations/:id/read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Mark all messages in a conversation as read' })
  @ApiParam({ name: 'id', description: 'Conversation ID' })
  @ApiResponse({ status: 204, description: 'All messages marked as read' })
  markAllAsRead(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.markAllAsRead(id, doctorId);
  }

  @Get('unread/count')
  @ApiOperation({ summary: 'Get unread message count' })
  @ApiResponse({ status: 200, description: 'Unread count retrieved successfully' })
  getUnreadCount(@CurrentDoctor('id') doctorId: string) {
    return this.messagesService.getUnreadCount(doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a message (soft delete)' })
  @ApiParam({ name: 'id', description: 'Message ID' })
  @ApiResponse({ status: 204, description: 'Message deleted successfully' })
  deleteMessage(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.messagesService.deleteMessage(id, doctorId);
  }
}
