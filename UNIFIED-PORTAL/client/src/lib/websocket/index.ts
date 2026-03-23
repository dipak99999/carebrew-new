// WebSocket stubs for unified portal
// All portal pages that use sockets will get these no-op stubs
// Real WebSocket connections can be added later per portal context

const noop = () => {};

// Generic socket stub with all common methods
const createSocketStub = () => ({
  connect: noop,
  disconnect: noop,
  on: (_event: string, _cb: any) => noop,
  off: (_event: string, _cb: any) => noop,
  emit: (_event: string, ..._args: any[]) => noop,
  send: (_data: any) => noop,
  onAny: (_cb: any) => noop,
  offAny: (_cb: any) => noop,
  connected: false,
});

export const messagesSocket = {
  ...createSocketStub(),
  sendMessage: noop,
  joinConversation: noop,
  leaveConversation: noop,
  onNewMessage: (_cb: any) => noop,
  onMessageRead: (_cb: any) => noop,
};

export const appointmentsSocket = {
  ...createSocketStub(),
  onAppointmentUpdate: (_cb: any) => noop,
};

export const notificationsSocket = {
  ...createSocketStub(),
  onNewNotification: (_cb: any) => noop,
};

export const connectAllSockets = (_token: string) => {};
export const disconnectAllSockets = () => {};
