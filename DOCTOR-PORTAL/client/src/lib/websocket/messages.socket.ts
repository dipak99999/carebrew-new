import { io, Socket } from 'socket.io-client';
import { tokenStorage } from '../api/client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

class MessagesSocket {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  /**
   * Connect to messages WebSocket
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

    this.socket = io(`${WS_URL}/messages`, {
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
      console.log('Connected to messages socket:', data);
      this.emit('connected', data);
    });

    this.socket.on('message.received', (data) => {
      this.emit('message.received', data);
    });

    this.socket.on('message.sent', (data) => {
      this.emit('message.sent', data);
    });

    this.socket.on('user.typing', (data) => {
      this.emit('user.typing', data);
    });

    this.socket.on('user.online', (data) => {
      this.emit('user.online', data);
    });

    this.socket.on('user.offline', (data) => {
      this.emit('user.offline', data);
    });

    this.socket.on('conversation.all_read', (data) => {
      this.emit('conversation.all_read', data);
    });

    this.socket.on('message.error', (data) => {
      console.error('Message socket error:', data);
      this.emit('message.error', data);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from messages socket');
      this.emit('disconnected', {});
    });
  }

  /**
   * Send a message
   */
  sendMessage(data: any): void {
    this.socket?.emit('message.send', data);
  }

  /**
   * Update typing status
   */
  setTyping(conversationId: string, isTyping: boolean): void {
    this.socket?.emit('message.typing', { conversationId, isTyping });
  }

  /**
   * Mark message as read
   */
  markAsRead(messageId: string): void {
    this.socket?.emit('message.read', { messageId });
  }

  /**
   * Join conversation room
   */
  joinConversation(conversationId: string): void {
    this.socket?.emit('conversation.join', { conversationId });
  }

  /**
   * Leave conversation room
   */
  leaveConversation(conversationId: string): void {
    this.socket?.emit('conversation.leave', { conversationId });
  }

  /**
   * Mark all messages as read
   */
  markAllAsRead(conversationId: string): void {
    this.socket?.emit('conversation.mark_all_read', { conversationId });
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

export const messagesSocket = new MessagesSocket();
