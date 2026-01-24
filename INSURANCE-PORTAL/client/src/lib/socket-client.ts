import { io, Socket } from 'socket.io-client';
import { QueryClient } from '@tanstack/react-query';

class SocketClient {
  private socket: Socket | null = null;
  private queryClient: QueryClient | null = null;

  connect(token: string, queryClient: QueryClient) {
    if (this.socket?.connected) {
      return;
    }

    this.queryClient = queryClient;

    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';

    this.socket = io(wsUrl, {
      auth: {
        token,
      },
      query: {
        token,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    this.socket.on('error', (error: any) => {
      console.error('WebSocket error:', error);
    });

    // Notification events
    this.socket.on('notification:new', (data: any) => {
      console.log('New notification:', data);

      // Invalidate notifications query to refetch
      this.queryClient?.invalidateQueries({ queryKey: ['notifications'] });

      // Show toast notification
      if (window.dispatchEvent) {
        window.dispatchEvent(
          new CustomEvent('socket:notification', {
            detail: data,
          })
        );
      }
    });

    // Claim events
    this.socket.on('claim:status_changed', (data: any) => {
      console.log('Claim status changed:', data);

      // Invalidate relevant queries
      this.queryClient?.invalidateQueries({ queryKey: ['claims'] });
      this.queryClient?.invalidateQueries({ queryKey: ['claim', data.claimId] });
      this.queryClient?.invalidateQueries({ queryKey: ['dashboard'] });

      // Dispatch custom event
      if (window.dispatchEvent) {
        window.dispatchEvent(
          new CustomEvent('socket:claim_update', {
            detail: data,
          })
        );
      }
    });

    // Fraud alert events
    this.socket.on('fraud:alert', (data: any) => {
      console.log('Fraud alert:', data);

      // Invalidate fraud alerts queries
      this.queryClient?.invalidateQueries({ queryKey: ['fraud', 'alerts'] });
      this.queryClient?.invalidateQueries({ queryKey: ['dashboard'] });

      // Dispatch custom event
      if (window.dispatchEvent) {
        window.dispatchEvent(
          new CustomEvent('socket:fraud_alert', {
            detail: data,
          })
        );
      }
    });

    // Payment events
    this.socket.on('payment:processed', (data: any) => {
      console.log('Payment processed:', data);

      // Invalidate payment queries
      this.queryClient?.invalidateQueries({ queryKey: ['payments'] });
      this.queryClient?.invalidateQueries({ queryKey: ['payment', data.paymentId] });
      this.queryClient?.invalidateQueries({ queryKey: ['dashboard'] });

      // Dispatch custom event
      if (window.dispatchEvent) {
        window.dispatchEvent(
          new CustomEvent('socket:payment_update', {
            detail: data,
          })
        );
      }
    });

    // Document upload events
    this.socket.on('document:uploaded', (data: any) => {
      console.log('Document uploaded:', data);

      // Invalidate claim documents
      this.queryClient?.invalidateQueries({ queryKey: ['claim', data.claimId, 'documents'] });

      // Dispatch custom event
      if (window.dispatchEvent) {
        window.dispatchEvent(
          new CustomEvent('socket:document_upload', {
            detail: data,
          })
        );
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  emit(event: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (data: any) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  get isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

// Export singleton instance
export const socketClient = new SocketClient();
