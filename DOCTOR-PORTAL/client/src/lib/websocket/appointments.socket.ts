import { io, Socket } from 'socket.io-client';
import { tokenStorage } from '../api/client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

class AppointmentsSocket {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  /**
   * Connect to appointments WebSocket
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

    this.socket = io(`${WS_URL}/appointments`, {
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
      console.log('Connected to appointments socket:', data);
      this.emit('connected', data);
    });

    this.socket.on('appointment.created', (data) => {
      this.emit('appointment.created', data);
    });

    this.socket.on('appointment.updated', (data) => {
      this.emit('appointment.updated', data);
    });

    this.socket.on('appointment.cancelled', (data) => {
      this.emit('appointment.cancelled', data);
    });

    this.socket.on('appointment.joined', (data) => {
      this.emit('appointment.joined', data);
    });

    this.socket.on('appointment.left', (data) => {
      this.emit('appointment.left', data);
    });

    this.socket.on('appointment.error', (data) => {
      console.error('Appointment socket error:', data);
      this.emit('appointment.error', data);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from appointments socket');
      this.emit('disconnected', {});
    });
  }

  /**
   * Join appointment room
   */
  joinAppointment(appointmentId: string): void {
    this.socket?.emit('appointment.join', { appointmentId });
  }

  /**
   * Leave appointment room
   */
  leaveAppointment(appointmentId: string): void {
    this.socket?.emit('appointment.leave', { appointmentId });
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

export const appointmentsSocket = new AppointmentsSocket();
