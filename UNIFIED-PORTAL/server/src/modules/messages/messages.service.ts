import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message, MessageStatus, MessageType, SenderType, ReplyTo } from './entities/message.entity';
import { Conversation, ConversationStatus } from './entities/conversation.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import {
  CreateConversationDto,
  SendMessageDto,
  QueryMessagesDto,
  QueryConversationsDto,
} from './dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}

  /**
   * Create a new conversation
   */
  async createConversation(
    createConversationDto: CreateConversationDto,
    doctorId?: string,
  ): Promise<Conversation> {
    // Check if conversation already exists
    const existingConversation = await this.conversationRepository.findOne({
      where: {
        doctorId,
        patientId: createConversationDto.patientId,
        status: ConversationStatus.ACTIVE,
      },
    });

    if (existingConversation) {
      return existingConversation;
    }

    const doctor = doctorId
      ? await this.doctorRepository.findOne({ where: { id: doctorId } })
      : null;

    const conversation = new Conversation();
    conversation.doctorId = doctorId;
    conversation.patientId = createConversationDto.patientId;
    conversation.patientName = createConversationDto.patientName;
    conversation.patientEmail = createConversationDto.patientEmail;
    conversation.patientCaseId = createConversationDto.patientCaseId;
    conversation.title = createConversationDto.title;
    conversation.conversationType =
      createConversationDto.conversationType;
    conversation.status = ConversationStatus.ACTIVE;
    conversation.initiatedBy = doctor ? 'doctor' : 'system';
    conversation.startedAt = new Date();

    return this.conversationRepository.save(conversation);
  }

  /**
   * Get all conversations for a doctor
   */
  async getConversations(
    query: QueryConversationsDto,
    doctorId?: string,
  ): Promise<{ data: Conversation[]; total: number; page: number; limit: number }> {
    const {
      status,
      conversationType,
      patientCaseId,
      search,
      unreadOnly,
      page = 1,
      limit = 20,
      sortBy = 'lastMessageAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.conversationRepository
      .createQueryBuilder('conversation')
      .leftJoinAndSelect('conversation.doctor', 'doctor')
      .where('conversation.doctorId = :doctorId', { doctorId });

    if (status) {
      queryBuilder.andWhere('conversation.status = :status', { status });
    }

    if (conversationType) {
      queryBuilder.andWhere('conversation.conversationType = :conversationType', {
        conversationType,
      });
    }

    if (patientCaseId) {
      queryBuilder.andWhere('conversation.patientCaseId = :patientCaseId', {
        patientCaseId,
      });
    }

    if (unreadOnly) {
      queryBuilder.andWhere('conversation.doctorUnreadCount > 0');
    }

    if (search) {
      queryBuilder.andWhere(
        '(conversation.title LIKE :search OR conversation.patientName LIKE :search OR conversation.lastMessageText LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const allowedSortFields = ['createdAt', 'lastMessageAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'lastMessageAt';
    queryBuilder.orderBy(`conversation.${sortField}`, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Get a single conversation
   */
  async getConversation(id: string, doctorId?: string): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id, doctorId },
      relations: ['doctor'],
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID ${id} not found`);
    }

    return conversation;
  }

  /**
   * Send a message
   */
  async sendMessage(
    sendMessageDto: SendMessageDto,
    doctorId?: string,
  ): Promise<Message> {
    const conversation = await this.getConversation(
      sendMessageDto.conversationId,
      doctorId,
    );

    const doctor = doctorId
      ? await this.doctorRepository.findOne({ where: { id: doctorId } })
      : null;

    const message = new Message();
    message.conversationId = sendMessageDto.conversationId;
    message.senderId = doctorId || 'system';
    message.senderType = doctor ? SenderType.DOCTOR : SenderType.SYSTEM;
    message.senderName = doctor
      ? `${doctor.firstName} ${doctor.lastName}`
      : 'System';
    message.senderAvatar = doctor?.avatar;
    message.doctorId = doctorId;
    message.receiverId = conversation.patientId;
    message.receiverType = SenderType.PATIENT;
    message.receiverName = conversation.patientName;
    message.messageType = sendMessageDto.messageType || MessageType.TEXT;
    message.content = sendMessageDto.content;
    message.attachments = sendMessageDto.attachments || [];
    message.attachmentCount = sendMessageDto.attachments?.length || 0;
    message.status = MessageStatus.SENT;
    message.sentAt = new Date();
    message.isUrgent = sendMessageDto.isUrgent || false;
    message.isImportant = sendMessageDto.isImportant || false;

    // Handle reply
    if (sendMessageDto.replyToMessageId) {
      const replyToMessage = await this.messageRepository.findOne({
        where: { id: sendMessageDto.replyToMessageId },
      });

      if (replyToMessage) {
        message.isReply = true;
        message.replyToMessageId = sendMessageDto.replyToMessageId;
        message.replyTo = {
          messageId: replyToMessage.id,
          messageText: replyToMessage.content,
          senderName: replyToMessage.senderName,
          senderId: replyToMessage.senderId,
          senderType: replyToMessage.senderType,
          sentAt: replyToMessage.sentAt,
        } as ReplyTo;

        // Increment reply count
        await this.messageRepository.update(
          { id: sendMessageDto.replyToMessageId },
          { replyCount: () => 'replyCount + 1' },
        );
      }
    }

    const savedMessage = await this.messageRepository.save(message);

    // Update conversation
    await this.conversationRepository.update(
      { id: sendMessageDto.conversationId },
      {
        lastMessageAt: new Date(),
        lastMessageText: sendMessageDto.content,
        lastMessageSenderId: doctorId,
        lastMessageSenderName: message.senderName,
        messagesCount: () => 'messagesCount + 1',
        patientUnreadCount: () => 'patientUnreadCount + 1',
      },
    );

    return savedMessage;
  }

  /**
   * Get messages in a conversation
   */
  async getMessages(
    query: QueryMessagesDto,
    doctorId?: string,
  ): Promise<{ data: Message[]; total: number; page: number; limit: number }> {
    const {
      conversationId,
      messageType,
      status,
      search,
      unreadOnly,
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    // Verify conversation belongs to doctor
    if (conversationId) {
      await this.getConversation(conversationId, doctorId);
    }

    const queryBuilder = this.messageRepository
      .createQueryBuilder('message')
      .leftJoinAndSelect('message.doctor', 'doctor')
      .leftJoinAndSelect('message.conversation', 'conversation');

    if (conversationId) {
      queryBuilder.andWhere('message.conversationId = :conversationId', {
        conversationId,
      });
    }

    if (messageType) {
      queryBuilder.andWhere('message.messageType = :messageType', { messageType });
    }

    if (status) {
      queryBuilder.andWhere('message.status = :status', { status });
    }

    if (unreadOnly) {
      queryBuilder.andWhere('message.isRead = :isRead', { isRead: false });
      queryBuilder.andWhere('message.receiverType = :receiverType', {
        receiverType: SenderType.DOCTOR,
      });
    }

    if (search) {
      queryBuilder.andWhere('message.content LIKE :search', {
        search: `%${search}%`,
      });
    }

    const allowedSortFields = ['createdAt', 'sentAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`message.${sortField}`, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Mark message as read
   */
  async markAsRead(messageId: string, doctorId?: string): Promise<Message> {
    const message = await this.messageRepository.findOne({
      where: { id: messageId },
      relations: ['conversation'],
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${messageId} not found`);
    }

    // Verify conversation belongs to doctor
    if (message.conversation.doctorId !== doctorId) {
      throw new BadRequestException('Unauthorized');
    }

    // Only mark as read if doctor is the receiver
    if (message.receiverType !== SenderType.DOCTOR) {
      return message;
    }

    message.isRead = true;
    message.readAt = new Date();
    message.status = MessageStatus.READ;

    const updatedMessage = await this.messageRepository.save(message);

    // Decrement unread count in conversation
    await this.conversationRepository.update(
      { id: message.conversationId },
      {
        doctorUnreadCount: () => 'GREATEST(doctorUnreadCount - 1, 0)',
        doctorLastReadAt: new Date(),
      },
    );

    return updatedMessage;
  }

  /**
   * Mark all messages in a conversation as read
   */
  async markAllAsRead(conversationId: string, doctorId?: string): Promise<void> {
    const conversation = await this.getConversation(conversationId, doctorId);

    await this.messageRepository.update(
      {
        conversationId,
        receiverType: SenderType.DOCTOR,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
        status: MessageStatus.READ,
      },
    );

    await this.conversationRepository.update(
      { id: conversationId },
      {
        doctorUnreadCount: 0,
        doctorLastReadAt: new Date(),
      },
    );
  }

  /**
   * Get unread message count
   */
  async getUnreadCount(doctorId: string): Promise<number> {
    const result = await this.conversationRepository
      .createQueryBuilder('conversation')
      .select('SUM(conversation.doctorUnreadCount)', 'total')
      .where('conversation.doctorId = :doctorId', { doctorId })
      .andWhere('conversation.status = :status', {
        status: ConversationStatus.ACTIVE,
      })
      .getRawOne();

    return parseInt(result?.total || '0', 10);
  }

  /**
   * Update typing status
   */
  async updateTypingStatus(
    conversationId: string,
    isTyping: boolean,
    doctorId?: string,
  ): Promise<void> {
    await this.getConversation(conversationId, doctorId);

    await this.conversationRepository.update(
      { id: conversationId },
      {
        isDoctorTyping: isTyping,
        doctorTypingAt: isTyping ? new Date() : null,
      },
    );
  }

  /**
   * Update online status
   */
  async updateOnlineStatus(
    conversationId: string,
    isOnline: boolean,
    doctorId?: string,
  ): Promise<void> {
    await this.getConversation(conversationId, doctorId);

    await this.conversationRepository.update(
      { id: conversationId },
      {
        isDoctorOnline: isOnline,
        doctorLastSeenAt: new Date(),
      },
    );
  }

  /**
   * Archive conversation
   */
  async archiveConversation(
    conversationId: string,
    doctorId?: string,
  ): Promise<Conversation> {
    const conversation = await this.getConversation(conversationId, doctorId);

    conversation.status = ConversationStatus.ARCHIVED;
    conversation.archivedAt = new Date();
    conversation.archivedBy = doctorId;

    return this.conversationRepository.save(conversation);
  }

  /**
   * Close conversation
   */
  async closeConversation(
    conversationId: string,
    reason: string,
    doctorId?: string,
  ): Promise<Conversation> {
    const conversation = await this.getConversation(conversationId, doctorId);

    conversation.status = ConversationStatus.CLOSED;
    conversation.closedAt = new Date();
    conversation.closedBy = doctorId;
    conversation.closureReason = reason;

    return this.conversationRepository.save(conversation);
  }

  /**
   * Delete message (soft delete for sender)
   */
  async deleteMessage(messageId: string, doctorId?: string): Promise<void> {
    const message = await this.messageRepository.findOne({
      where: { id: messageId },
      relations: ['conversation'],
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${messageId} not found`);
    }

    // Verify conversation belongs to doctor
    if (message.conversation.doctorId !== doctorId) {
      throw new BadRequestException('Unauthorized');
    }

    // Soft delete for sender
    if (message.senderId === doctorId) {
      message.isDeletedBySender = true;
      message.deletedBySenderAt = new Date();
    }

    await this.messageRepository.save(message);
  }
}
