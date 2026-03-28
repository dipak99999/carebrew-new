import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  // Map userId → Set of socket IDs
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit() {
    this.logger.log('Notifications WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      // Extract JWT from handshake auth or query
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '') ||
        (client.handshake.query?.token as string);

      if (!token) {
        this.logger.warn(`Client ${client.id} connected without token — disconnecting`);
        client.emit('error', { message: 'Authentication required' });
        client.disconnect();
        return;
      }

      // Verify JWT
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      const userId = payload.sub || payload.id;
      if (!userId) {
        client.disconnect();
        return;
      }

      // Store the mapping
      (client as any).userId = userId;

      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      // Join a room named after the user ID for easy targeting
      client.join(`user:${userId}`);

      this.logger.log(
        `Client ${client.id} connected for user ${userId} (${this.userSockets.get(userId)!.size} active connections)`,
      );

      // Send a welcome event
      client.emit('connected', {
        message: 'Connected to notifications',
        userId,
      });
    } catch (error) {
      this.logger.warn(`Client ${client.id} auth failed: ${error.message}`);
      client.emit('error', { message: 'Invalid token' });
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = (client as any).userId;
    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)!.delete(client.id);
      if (this.userSockets.get(userId)!.size === 0) {
        this.userSockets.delete(userId);
      }
      this.logger.log(`Client ${client.id} disconnected (user ${userId})`);
    }
  }

  /**
   * Send a notification to a specific user across all their connected devices
   */
  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
    this.logger.log(`Sent "${event}" to user ${userId}`);
  }

  /**
   * Send a new notification to the user (real-time push)
   */
  pushNotification(userId: string, notification: any) {
    this.sendToUser(userId, 'notification', notification);
  }

  /**
   * Notify the user their unread count changed
   */
  pushUnreadCount(userId: string, count: number) {
    this.sendToUser(userId, 'unread-count', { count });
  }

  /**
   * Broadcast to all connected clients (e.g., system maintenance)
   */
  broadcastAll(event: string, data: any) {
    this.server.emit(event, data);
  }

  /**
   * Check if a user is currently online
   */
  isUserOnline(userId: string): boolean {
    return this.userSockets.has(userId) && this.userSockets.get(userId)!.size > 0;
  }

  /**
   * Client acknowledges a notification as read
   */
  @SubscribeMessage('mark-read')
  handleMarkRead(client: Socket, payload: { notificationId: string }) {
    this.logger.log(
      `User ${(client as any).userId} marked notification ${payload.notificationId} as read via socket`,
    );
    // The actual DB update happens via the REST endpoint;
    // this just lets other tabs of the same user know
    const userId = (client as any).userId;
    if (userId) {
      client.to(`user:${userId}`).emit('notification-read', {
        notificationId: payload.notificationId,
      });
    }
  }
}
