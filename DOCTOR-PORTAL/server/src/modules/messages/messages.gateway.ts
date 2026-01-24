import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto';

interface AuthenticatedSocket extends Socket {
  doctorId?: string;
  doctorName?: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/messages',
})
export class MessagesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedDoctors = new Map<string, string>(); // doctorId -> socketId

  constructor(
    private readonly messagesService: MessagesService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake auth
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      client.doctorId = payload.sub;
      client.doctorName = `${payload.firstName} ${payload.lastName}`;

      // Track connected doctor
      this.connectedDoctors.set(payload.sub, client.id);

      // Notify about connection
      client.emit('connected', {
        message: 'Successfully connected to messages',
        doctorId: payload.sub,
      });

      console.log(`Doctor ${payload.sub} connected to messages gateway`);
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.doctorId) {
      this.connectedDoctors.delete(client.doctorId);
      console.log(`Doctor ${client.doctorId} disconnected from messages gateway`);
    }
  }

  @SubscribeMessage('message.send')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: SendMessageDto,
  ) {
    try {
      const message = await this.messagesService.sendMessage(
        data,
        client.doctorId,
      );

      // Emit to sender
      client.emit('message.sent', message);

      // Emit to patient (if connected to patient portal)
      // This would require coordination between doctor and patient portals
      // For now, we'll just emit to the conversation room
      this.server.to(`conversation:${data.conversationId}`).emit('message.received', message);

      return { success: true, message };
    } catch (error) {
      client.emit('message.error', {
        error: error.message,
        timestamp: new Date(),
      });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('message.typing')
  async handleTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string; isTyping: boolean },
  ) {
    try {
      await this.messagesService.updateTypingStatus(
        data.conversationId,
        data.isTyping,
        client.doctorId,
      );

      // Broadcast typing status to conversation room
      this.server.to(`conversation:${data.conversationId}`).emit('user.typing', {
        conversationId: data.conversationId,
        userId: client.doctorId,
        userName: client.doctorName,
        userType: 'doctor',
        isTyping: data.isTyping,
        timestamp: new Date(),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('message.read')
  async handleMarkAsRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string },
  ) {
    try {
      const message = await this.messagesService.markAsRead(
        data.messageId,
        client.doctorId,
      );

      // Broadcast read receipt to conversation room
      this.server.to(`conversation:${message.conversationId}`).emit('message.read', {
        messageId: data.messageId,
        conversationId: message.conversationId,
        readBy: client.doctorId,
        readAt: message.readAt,
      });

      return { success: true, message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('conversation.join')
  async handleJoinConversation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    try {
      // Verify conversation belongs to doctor
      await this.messagesService.getConversation(
        data.conversationId,
        client.doctorId,
      );

      // Join conversation room
      client.join(`conversation:${data.conversationId}`);

      // Update online status
      await this.messagesService.updateOnlineStatus(
        data.conversationId,
        true,
        client.doctorId,
      );

      // Notify others in the conversation
      this.server.to(`conversation:${data.conversationId}`).emit('user.online', {
        conversationId: data.conversationId,
        userId: client.doctorId,
        userName: client.doctorName,
        userType: 'doctor',
        isOnline: true,
        timestamp: new Date(),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('conversation.leave')
  async handleLeaveConversation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    try {
      // Leave conversation room
      client.leave(`conversation:${data.conversationId}`);

      // Update online status
      await this.messagesService.updateOnlineStatus(
        data.conversationId,
        false,
        client.doctorId,
      );

      // Notify others in the conversation
      this.server.to(`conversation:${data.conversationId}`).emit('user.offline', {
        conversationId: data.conversationId,
        userId: client.doctorId,
        userName: client.doctorName,
        userType: 'doctor',
        isOnline: false,
        timestamp: new Date(),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('conversation.mark_all_read')
  async handleMarkAllAsRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    try {
      await this.messagesService.markAllAsRead(
        data.conversationId,
        client.doctorId,
      );

      // Broadcast to conversation room
      this.server.to(`conversation:${data.conversationId}`).emit('conversation.all_read', {
        conversationId: data.conversationId,
        readBy: client.doctorId,
        timestamp: new Date(),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Emit message to a specific doctor
   */
  emitToDoctor(doctorId: string, event: string, data: any) {
    const socketId = this.connectedDoctors.get(doctorId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
    }
  }

  /**
   * Emit message to all doctors in a conversation
   */
  emitToConversation(conversationId: string, event: string, data: any) {
    this.server.to(`conversation:${conversationId}`).emit(event, data);
  }

  /**
   * Check if doctor is online
   */
  isDoctorOnline(doctorId: string): boolean {
    return this.connectedDoctors.has(doctorId);
  }
}
