// WebSocket shim for unified portal
// Doctor Portal pages import connectAllSockets, disconnectAllSockets, etc.
// In the unified portal, WebSocket connections are optional — they'll be connected
// when the Doctor Portal context is active.

const noop = () => {};

export const messagesSocket = {
  connect: noop,
  disconnect: noop,
  sendMessage: noop,
  onNewMessage: (_cb: any) => noop,
  onMessageRead: (_cb: any) => noop,
};

export const appointmentsSocket = {
  connect: noop,
  disconnect: noop,
  onAppointmentUpdate: (_cb: any) => noop,
};

export const notificationsSocket = {
  connect: noop,
  disconnect: noop,
  on: (_event: string, _cb: any) => noop,
  off: (_event: string, _cb: any) => noop,
  onNewNotification: (_cb: any) => noop,
};

export const connectAllSockets = (_token: string) => {
  // TODO: Connect to Doctor Portal WebSocket when in doctor context
};

export const disconnectAllSockets = () => {
  // TODO: Disconnect all sockets
};
