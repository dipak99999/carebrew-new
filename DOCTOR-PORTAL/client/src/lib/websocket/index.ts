// WebSocket clients
export { messagesSocket } from './messages.socket';
export { notificationsSocket } from './notifications.socket';
export { appointmentsSocket } from './appointments.socket';

// Helper to connect all sockets
export const connectAllSockets = (): void => {
  const { messagesSocket } = require('./messages.socket');
  const { notificationsSocket } = require('./notifications.socket');
  const { appointmentsSocket } = require('./appointments.socket');

  messagesSocket.connect();
  notificationsSocket.connect();
  appointmentsSocket.connect();
};

// Helper to disconnect all sockets
export const disconnectAllSockets = (): void => {
  const { messagesSocket } = require('./messages.socket');
  const { notificationsSocket } = require('./notifications.socket');
  const { appointmentsSocket } = require('./appointments.socket');

  messagesSocket.disconnect();
  notificationsSocket.disconnect();
  appointmentsSocket.disconnect();
};
