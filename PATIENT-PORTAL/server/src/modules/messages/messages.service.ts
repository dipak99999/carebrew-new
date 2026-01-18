import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { Conversation } from './entities/conversation.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
  ) {}

  async getConversations(userId: string): Promise<Conversation[]> {
    return this.conversationRepository.find({
      where: [{ participant1Id: userId }, { participant2Id: userId }],
    });
  }

  async getMessages(threadId: string): Promise<Message[]> {
    return this.messageRepository.find({ where: { threadId } });
  }
}
