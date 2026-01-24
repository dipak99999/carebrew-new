// WebSocket clients
import { messagesSocket } from './messages.socket';
import { notificationsSocket } from './notifications.socket';
import { appointmentsSocket } from './appointments.socket';

// Re-export for individual use
export { messagesSocket, notificationsSocket, appointmentsSocket };

// Helper to connect all sockets
export const connectAllSockets = (): void => {
  messagesSocket.connect();
  notificationsSocket.connect();
  appointmentsSocket.connect();
};

// Helper to disconnect all sockets
export const disconnectAllSockets = (): void => {
  messagesSocket.disconnect();
  notificationsSocket.disconnect();
  appointmentsSocket.disconnect();
};
