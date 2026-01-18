import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { Message } from './entities/message.entity';
import { Conversation } from './entities/conversation.entity';
import { VideoConsultation } from './entities/video-consultation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Message, Conversation, VideoConsultation])],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
