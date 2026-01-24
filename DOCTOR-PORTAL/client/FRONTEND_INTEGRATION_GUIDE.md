# Frontend Integration Guide

## 🎯 API Client Setup Complete

The frontend API client has been fully implemented and is ready for integration with your React components!

---

## 📁 File Structure

```
client/src/lib/
├── api/
│   ├── client.ts                 # Axios instance with interceptors
│   ├── auth.service.ts          # Authentication endpoints
│   ├── cases.service.ts         # Cases management
│   ├── appointments.service.ts  # Appointments management
│   ├── messages.service.ts      # Messaging system
│   ├── notifications.service.ts # Notifications
│   ├── dashboard.service.ts     # Dashboard statistics
│   └── index.ts                 # Exports all services
└── websocket/
    ├── messages.socket.ts       # Messages WebSocket client
    ├── notifications.socket.ts  # Notifications WebSocket client
    ├── appointments.socket.ts   # Appointments WebSocket client
    └── index.ts                 # WebSocket helpers
```

---

## 🚀 Quick Start

### 1. Environment Setup

Create `.env` file (copy from `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:3001/api/v1
VITE_WS_URL=http://localhost:3001
```

### 2. Import Services

```typescript
import {
  authService,
  casesService,
  appointmentsService,
  messagesService,
  notificationsService,
  dashboardService,
} from '@/lib/api';

import {
  messagesSocket,
  notificationsSocket,
  appointmentsSocket,
  connectAllSockets,
  disconnectAllSockets,
} from '@/lib/websocket';
```

---

## 📚 Usage Examples

### Authentication

```typescript
// Login
try {
  const response = await authService.login({
    email: 'doctor@example.com',
    password: 'password123',
  });
  console.log('Logged in:', response.doctor);
  // Tokens are automatically stored
} catch (error) {
  console.error('Login failed:', handleApiError(error));
}

// Register
const newDoctor = await authService.register({
  email: 'doctor@example.com',
  password: 'password123',
  firstName: 'John',
  lastName: 'Doe',
  specialization: 'Cardiology',
});

// Request OTP
await authService.requestOtp('doctor@example.com');

// Login with OTP
const response = await authService.loginWithOtp({
  email: 'doctor@example.com',
  otp: '123456',
});

// Setup 2FA
const twoFASetup = await authService.setup2FA();
// Display twoFASetup.qrCode to user

// Verify 2FA
await authService.verify2FA('123456');

// Logout
await authService.logout();
```

### Cases Management

```typescript
// Create case
const newCase = await casesService.create({
  patientName: 'Jane Smith',
  patientEmail: 'jane@example.com',
  patientPhone: '+1234567890',
  caseTitle: 'Cardiac Checkup',
  urgency: 'medium',
  chiefComplaint: 'Chest pain',
  symptoms: ['chest pain', 'shortness of breath'],
});

// Get all cases
const cases = await casesService.findAll({
  status: 'new',
  page: 1,
  limit: 20,
  sortBy: 'createdAt',
  sortOrder: 'DESC',
});

// Get single case
const caseDetails = await casesService.findOne('case-id');

// Update case
await casesService.update('case-id', {
  status: 'under_review',
  notes: 'Initial review completed',
});

// Assign case to current doctor
await casesService.assign('case-id');

// Update case status
await casesService.updateStatus('case-id', 'in_progress');

// Get case timeline
const timeline = await casesService.getTimeline('case-id');

// Get statistics
const stats = await casesService.getStats();
```

### Appointments

```typescript
// Create appointment
const appointment = await appointmentsService.create({
  title: 'Follow-up Consultation',
  appointmentType: 'follow_up',
  patientInfo: {
    patientId: 'patient-id',
    patientName: 'Jane Smith',
    patientEmail: 'jane@example.com',
    patientPhone: '+1234567890',
  },
  scheduledAt: new Date('2024-02-01T10:00:00'),
  duration: 30,
  isVideoCall: true,
  reasonForVisit: 'Post-treatment checkup',
});

// Get all appointments
const appointments = await appointmentsService.findAll({
  status: 'scheduled',
  upcomingOnly: true,
  page: 1,
  limit: 20,
});

// Confirm appointment
await appointmentsService.confirm('appointment-id');

// Start appointment
await appointmentsService.start('appointment-id');

// Complete appointment
await appointmentsService.complete('appointment-id');

// Reschedule appointment
await appointmentsService.reschedule('appointment-id', {
  newScheduledAt: new Date('2024-02-02T14:00:00'),
  reason: 'Patient requested change',
});

// Cancel appointment
await appointmentsService.cancel('appointment-id', {
  cancellationReason: 'patient_request',
  cancellationNotes: 'Patient feeling better',
});
```

### Messages (REST + WebSocket)

```typescript
// REST API - Create conversation
const conversation = await messagesService.createConversation({
  patientId: 'patient-id',
  patientName: 'Jane Smith',
  patientEmail: 'jane@example.com',
  patientCaseId: 'case-id',
  conversationType: 'case_discussion',
});

// REST API - Send message
const message = await messagesService.sendMessage({
  conversationId: 'conversation-id',
  content: 'Hello, how are you feeling today?',
  messageType: 'text',
});

// REST API - Get messages
const messages = await messagesService.getMessages({
  conversationId: 'conversation-id',
  page: 1,
  limit: 50,
});

// REST API - Mark as read
await messagesService.markAsRead('message-id');
await messagesService.markAllAsRead('conversation-id');

// WebSocket - Connect
messagesSocket.connect();

// WebSocket - Join conversation
messagesSocket.joinConversation('conversation-id');

// WebSocket - Send message
messagesSocket.sendMessage({
  conversationId: 'conversation-id',
  content: 'Real-time message',
  messageType: 'text',
});

// WebSocket - Typing indicator
messagesSocket.setTyping('conversation-id', true);
setTimeout(() => messagesSocket.setTyping('conversation-id', false), 2000);

// WebSocket - Listen for new messages
messagesSocket.on('message.received', (data) => {
  console.log('New message:', data);
  // Update UI
});

// WebSocket - Listen for typing
messagesSocket.on('user.typing', (data) => {
  console.log('User typing:', data);
  // Show typing indicator
});

// WebSocket - Listen for online status
messagesSocket.on('user.online', (data) => {
  console.log('User online:', data);
});
```

### Notifications (REST + WebSocket)

```typescript
// REST API - Get notifications
const notifications = await notificationsService.findAll({
  unreadOnly: true,
  page: 1,
  limit: 20,
});

// REST API - Mark as read
await notificationsService.markAsRead('notification-id');
await notificationsService.markAllAsRead();

// REST API - Get unread count
const unreadCount = await notificationsService.getUnreadCount();

// WebSocket - Connect
notificationsSocket.connect();

// WebSocket - Listen for new notifications
notificationsSocket.on('notification.received', (data) => {
  console.log('New notification:', data.notification);
  // Show toast notification
  // Update badge count
});

// WebSocket - Listen for unread count updates
notificationsSocket.on('notification.unread_count', (data) => {
  console.log('Unread count:', data.unreadCount);
  // Update badge
});

// WebSocket - Mark as read
notificationsSocket.markAsRead('notification-id');

// WebSocket - Get unread count
notificationsSocket.getUnreadCount();
```

### Dashboard

```typescript
// Get dashboard statistics
const stats = await dashboardService.getStats();
console.log('Dashboard stats:', stats);
// { totalCases, totalAppointments, totalPlans, lastUpdated }
```

---

## 🔌 React Integration Examples

### useAuth Hook

```typescript
import { useState, useEffect } from 'react';
import { authService } from '@/lib/api';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());
  const [user, setUser] = useState(null);

  const login = async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    setUser(response.doctor);
    setIsAuthenticated(true);
    return response;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  return { isAuthenticated, user, login, logout };
};
```

### useCases Hook

```typescript
import { useState, useEffect } from 'react';
import { casesService } from '@/lib/api';

export const useCases = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCases = async (query = {}) => {
    setLoading(true);
    try {
      const result = await casesService.findAll(query);
      setCases(result.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  return { cases, loading, fetchCases };
};
```

### useWebSocket Hook

```typescript
import { useEffect } from 'react';
import { messagesSocket, notificationsSocket, connectAllSockets, disconnectAllSockets } from '@/lib/websocket';

export const useWebSocket = () => {
  useEffect(() => {
    connectAllSockets();

    return () => {
      disconnectAllSockets();
    };
  }, []);

  return {
    messagesSocket,
    notificationsSocket,
  };
};
```

### Component Example - Login Page

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, handleApiError } from '@/lib/api';

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

### Component Example - Messages with WebSocket

```typescript
import { useState, useEffect } from 'react';
import { messagesService } from '@/lib/api';
import { messagesSocket } from '@/lib/websocket';

export const MessagesPage = ({ conversationId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    // Load existing messages
    loadMessages();

    // Connect WebSocket
    messagesSocket.connect();
    messagesSocket.joinConversation(conversationId);

    // Listen for new messages
    messagesSocket.on('message.received', handleNewMessage);

    return () => {
      messagesSocket.off('message.received', handleNewMessage);
      messagesSocket.leaveConversation(conversationId);
    };
  }, [conversationId]);

  const loadMessages = async () => {
    const result = await messagesService.getMessages({ conversationId });
    setMessages(result.data);
  };

  const handleNewMessage = (data) => {
    setMessages((prev) => [...prev, data]);
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    // Send via WebSocket for real-time delivery
    messagesSocket.sendMessage({
      conversationId,
      content: newMessage,
      messageType: 'text',
    });

    setNewMessage('');
  };

  return (
    <div>
      <div className="messages">
        {messages.map((msg) => (
          <div key={msg.id}>{msg.content}</div>
        ))}
      </div>
      <input
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        placeholder="Type a message..."
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
};
```

---

## 🔐 Authentication Flow

1. **Login** → Tokens stored automatically
2. **Auto Token Refresh** → Interceptor handles expired tokens
3. **Protected Routes** → Check `authService.isAuthenticated()`
4. **Logout** → Tokens cleared, redirect to login

---

## ⚡ WebSocket Connection Lifecycle

1. **On App Load** (if authenticated):
   ```typescript
   connectAllSockets();
   ```

2. **On Logout**:
   ```typescript
   disconnectAllSockets();
   ```

3. **Auto-Reconnection**: Configured with 5 attempts, 1s delay

---

## 📦 Required Dependencies

Install Socket.IO client:

```bash
npm install socket.io-client axios
```

---

## 🎨 TypeScript Support

All services are fully typed with TypeScript interfaces. Import types:

```typescript
import type { Case, CreateCaseDto } from '@/lib/api';
import type { Appointment } from '@/lib/api';
import type { Message, Conversation } from '@/lib/api';
```

---

## 🧪 Testing API Calls

```typescript
// Test in browser console
import { casesService } from '@/lib/api';

// Create test case
const testCase = await casesService.create({
  patientName: 'Test Patient',
  patientEmail: 'test@example.com',
  caseTitle: 'Test Case',
  urgency: 'low',
});

console.log('Created case:', testCase);
```

---

## 🚨 Error Handling

```typescript
import { handleApiError } from '@/lib/api';

try {
  await casesService.create(data);
} catch (error) {
  const message = handleApiError(error);
  // Display error to user
  toast.error(message);
}
```

---

## ✅ Integration Checklist

- [x] API client configured with interceptors
- [x] JWT token management
- [x] Auto token refresh on 401
- [x] Auth service (login, register, OTP, 2FA)
- [x] Cases service with all endpoints
- [x] Appointments service with all endpoints
- [x] Messages service with WebSocket
- [x] Notifications service with WebSocket
- [x] Dashboard service
- [x] Error handling utilities
- [x] TypeScript types
- [x] Environment variables setup
- [x] WebSocket auto-reconnection
- [x] Connection lifecycle management

---

## 🚀 Next Steps

1. Update your React components to use these services
2. Create custom hooks for common operations
3. Implement protected routes with authentication
4. Connect WebSocket listeners in App.tsx
5. Add toast notifications for WebSocket events
6. Test all API endpoints with real backend

---

**All frontend API integration files are ready!** 🎉

Just import and use the services in your React components!
