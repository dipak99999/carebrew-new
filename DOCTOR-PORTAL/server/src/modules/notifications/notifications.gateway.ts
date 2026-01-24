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
import { JwtService } from '@nestjs/jwt';
import { NotificationsService } from './notifications.service';

interface AuthenticatedSocket extends Socket {
  doctorId?: string;
  doctorName?: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedDoctors = new Map<string, string>(); // doctorId -> socketId

  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake auth
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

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

      // Get unread count and send to client
      const unreadCount = await this.notificationsService.getUnreadCount(
        payload.sub,
      );

      // Notify about connection
      client.emit('connected', {
        message: 'Successfully connected to notifications',
        doctorId: payload.sub,
        unreadCount,
      });

      console.log(
        `Doctor ${payload.sub} connected to notifications gateway`,
      );
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.doctorId) {
      this.connectedDoctors.delete(client.doctorId);
      console.log(
        `Doctor ${client.doctorId} disconnected from notifications gateway`,
      );
    }
  }

  @SubscribeMessage('notification.mark_read')
  async handleMarkAsRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { notificationId: string },
  ) {
    try {
      const notification = await this.notificationsService.markAsRead(
        data.notificationId,
        client.doctorId,
      );

      // Get updated unread count
      const unreadCount = await this.notificationsService.getUnreadCount(
        client.doctorId,
      );

      // Emit confirmation to sender
      client.emit('notification.marked_read', {
        notification,
        unreadCount,
      });

      return { success: true, notification, unreadCount };
    } catch (error) {
      client.emit('notification.error', {
        error: error.message,
        timestamp: new Date(),
      });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('notification.mark_all_read')
  async handleMarkAllAsRead(@ConnectedSocket() client: AuthenticatedSocket) {
    try {
      await this.notificationsService.markAllAsRead(client.doctorId);

      // Get updated unread count (should be 0)
      const unreadCount = await this.notificationsService.getUnreadCount(
        client.doctorId,
      );

      // Emit confirmation to sender
      client.emit('notification.all_marked_read', {
        unreadCount,
        timestamp: new Date(),
      });

      return { success: true, unreadCount };
    } catch (error) {
      client.emit('notification.error', {
        error: error.message,
        timestamp: new Date(),
      });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('notification.dismiss')
  async handleDismiss(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { notificationId: string },
  ) {
    try {
      const notification = await this.notificationsService.dismiss(
        data.notificationId,
        client.doctorId,
      );

      // Emit confirmation to sender
      client.emit('notification.dismissed', {
        notification,
        timestamp: new Date(),
      });

      return { success: true, notification };
    } catch (error) {
      client.emit('notification.error', {
        error: error.message,
        timestamp: new Date(),
      });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('notification.get_unread_count')
  async handleGetUnreadCount(@ConnectedSocket() client: AuthenticatedSocket) {
    try {
      const unreadCount = await this.notificationsService.getUnreadCount(
        client.doctorId,
      );

      client.emit('notification.unread_count', {
        unreadCount,
        timestamp: new Date(),
      });

      return { success: true, unreadCount };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Emit notification to a specific doctor
   */
  async emitToDoctor(doctorId: string, notification: any) {
    const socketId = this.connectedDoctors.get(doctorId);
    if (socketId) {
      // Send the notification
      this.server.to(socketId).emit('notification.received', {
        notification,
        timestamp: new Date(),
      });

      // Also send updated unread count
      const unreadCount = await this.notificationsService.getUnreadCount(
        doctorId,
      );
      this.server.to(socketId).emit('notification.unread_count', {
        unreadCount,
        timestamp: new Date(),
      });

      return true;
    }
    return false;
  }

  /**
   * Broadcast notification to all connected doctors
   */
  broadcastNotification(notification: any) {
    this.server.emit('notification.broadcast', {
      notification,
      timestamp: new Date(),
    });
  }

  /**
   * Check if doctor is online
   */
  isDoctorOnline(doctorId: string): boolean {
    return this.connectedDoctors.has(doctorId);
  }

  /**
   * Get all connected doctor IDs
   */
  getConnectedDoctors(): string[] {
    return Array.from(this.connectedDoctors.keys());
  }
}
