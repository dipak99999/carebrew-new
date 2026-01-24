import { io, Socket } from 'socket.io-client';
import { tokenStorage } from '../api/client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

class NotificationsSocket {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  /**
   * Connect to notifications WebSocket
   */
  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    const token = tokenStorage.getToken();
    if (!token) {
      console.error('No auth token available for WebSocket connection');
      return;
    }

    this.socket = io(`${WS_URL}/notifications`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.setupListeners();
  }

  /**
   * Setup default listeners
   */
  private setupListeners(): void {
    if (!this.socket) return;

    this.socket.on('connected', (data) => {
      console.log('Connected to notifications socket:', data);
      this.emit('connected', data);
    });

    this.socket.on('notification.received', (data) => {
      this.emit('notification.received', data);
    });

    this.socket.on('notification.marked_read', (data) => {
      this.emit('notification.marked_read', data);
    });

    this.socket.on('notification.all_marked_read', (data) => {
      this.emit('notification.all_marked_read', data);
    });

    this.socket.on('notification.dismissed', (data) => {
      this.emit('notification.dismissed', data);
    });

    this.socket.on('notification.unread_count', (data) => {
      this.emit('notification.unread_count', data);
    });

    this.socket.on('notification.broadcast', (data) => {
      this.emit('notification.broadcast', data);
    });

    this.socket.on('notification.error', (data) => {
      console.error('Notification socket error:', data);
      this.emit('notification.error', data);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from notifications socket');
      this.emit('disconnected', {});
    });
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: string): void {
    this.socket?.emit('notification.mark_read', { notificationId });
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    this.socket?.emit('notification.mark_all_read');
  }

  /**
   * Dismiss notification
   */
  dismiss(notificationId: string): void {
    this.socket?.emit('notification.dismiss', { notificationId });
  }

  /**
   * Get unread count
   */
  getUnreadCount(): void {
    this.socket?.emit('notification.get_unread_count');
  }

  /**
   * Subscribe to event
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  /**
   * Unsubscribe from event
   */
  off(event: string, callback: Function): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
    }
  }

  /**
   * Emit event to listeners
   */
  private emit(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach((callback) => callback(data));
    }
  }

  /**
   * Disconnect from socket
   */
  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.listeners.clear();
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const notificationsSocket = new NotificationsSocket();
