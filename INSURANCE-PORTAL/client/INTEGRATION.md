# Frontend-Backend Integration Guide

## Overview

This document describes the integration between the React frontend and the NestJS backend for the Insurance Portal application.

## Backend Configuration

**Backend URL:** `http://localhost:3001/api/v1`
**WebSocket URL:** `ws://localhost:3001`
**Total Endpoints:** 86 endpoints across 10 modules

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx       # Route protection wrapper
│   ├── layout/                       # Layout components
│   └── ui/                          # shadcn/ui components
├── contexts/
│   └── AuthContext.tsx              # Authentication state management
├── hooks/
│   └── useSocket.ts                 # WebSocket event listener hook
├── lib/
│   ├── api-client.ts                # Axios instance with interceptors
│   └── socket-client.ts             # WebSocket client singleton
├── pages/
│   ├── Login.tsx                    # Login page (password & OTP)
│   ├── Register.tsx                 # User registration page
│   ├── Dashboard.tsx                # Main dashboard (integrated with API)
│   ├── AllClaims.tsx                # Claims list (integrated with API)
│   └── [other pages...]
├── services/
│   ├── analytics.service.ts         # Analytics API calls
│   ├── auth.service.ts              # Authentication API calls
│   ├── claims.service.ts            # Claims management API calls
│   ├── fraud.service.ts             # Fraud detection API calls
│   ├── notifications.service.ts     # Notifications API calls
│   ├── payments.service.ts          # Payment processing API calls
│   ├── preauth.service.ts           # Pre-authorization API calls
│   ├── providers.service.ts         # Provider management API calls
│   ├── users.service.ts             # User management API calls
│   └── index.ts                     # Service exports
└── types/
    └── index.ts                     # TypeScript type definitions
```

## Environment Variables

Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:3001/api/v1
VITE_WS_URL=ws://localhost:3001
```

## Dependencies Installed

- `axios` - HTTP client for API requests
- `socket.io-client` - WebSocket client for real-time updates

## Authentication Flow

### 1. Login Process

**Two methods available:**

#### Password Login
1. User enters email and password
2. `authService.login()` calls `POST /auth/login`
3. Backend returns `{ user, tokens: { accessToken, refreshToken } }`
4. Tokens stored in `localStorage`
5. WebSocket connection established
6. User redirected to dashboard

#### OTP Login
1. User enters email
2. `authService.sendOTP()` calls `POST /auth/otp/send`
3. User receives 6-digit OTP via email
4. User enters OTP
5. `authService.verifyOTP()` calls `POST /auth/otp/verify`
6. Backend returns tokens
7. Same flow as password login

### 2. Token Management

**Access Token:**
- Stored in `localStorage` as `accessToken`
- Automatically added to all API requests via axios interceptor
- Expires after configured time (typically 15 minutes)

**Refresh Token:**
- Stored in `localStorage` as `refreshToken`
- Used to obtain new access token when expired
- Handled automatically by axios response interceptor

**Auto-Refresh Logic:**
```typescript
// In api-client.ts
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Try to refresh token
      const refreshToken = localStorage.getItem('refreshToken');
      const response = await axios.post('/auth/refresh', { refreshToken });
      // Update tokens and retry original request
    }
  }
);
```

### 3. Protected Routes

All authenticated routes are wrapped with `<ProtectedRoute />`:

```typescript
<Route element={<ProtectedRoute />}>
  <Route element={<AppLayout />}>
    <Route path="/" element={<Dashboard />} />
    // ... other protected routes
  </Route>
</Route>
```

## API Integration

### Using Services

All API calls are made through service modules:

```typescript
import { claimsService } from '@/services/claims.service';

// In a React component
const { data, isLoading, error } = useQuery({
  queryKey: ['claims', filters],
  queryFn: () => claimsService.getClaims(filters),
});
```

### Available Services

#### 1. Authentication Service (`auth.service.ts`)
- `register(data)` - Register new user
- `login(email, password)` - Login with credentials
- `logout()` - Logout user
- `sendOTP(email)` - Send OTP to email
- `verifyOTP(email, otp)` - Verify OTP
- `refreshToken(token)` - Refresh access token
- `getMe()` - Get current user profile
- `updateProfile(data)` - Update user profile
- `changePassword(current, new)` - Change password

#### 2. Claims Service (`claims.service.ts`)
- `getClaims(filters)` - Get all claims with pagination
- `getClaimById(id)` - Get single claim details
- `createClaim(data)` - Create new claim
- `updateClaim(id, data)` - Update claim
- `submitClaim(id)` - Submit claim for review
- `verifyClaim(id, notes)` - Verify claim
- `approveClaim(id, data)` - Approve claim
- `rejectClaim(id, reason)` - Reject claim
- `assignClaim(id, userId)` - Assign claim to user
- `getTimeline(id)` - Get claim timeline
- `uploadDocument(claimId, file, type)` - Upload document
- `getDocuments(claimId)` - Get claim documents

#### 3. Fraud Service (`fraud.service.ts`)
- `getAlerts(filters)` - Get fraud alerts
- `getAlertById(id)` - Get alert details
- `getRiskScore(claimId)` - Calculate risk score
- `scanClaim(claimId)` - Scan claim for fraud
- `investigateAlert(id, notes)` - Start investigation
- `resolveAlert(id, resolution, isFraudulent)` - Resolve alert
- `getPatterns()` - Get fraud patterns

#### 4. Payments Service (`payments.service.ts`)
- `getPayments(filters)` - Get all payments
- `getPaymentById(id)` - Get payment details
- `createPayment(data)` - Create payment
- `processPayment(id, data)` - Process payment
- `schedulePayment(id, date)` - Schedule payment
- `reconcilePayment(id, data)` - Reconcile payment
- `getQueue()` - Get payment queue
- `batchProcess(ids)` - Batch process payments

#### 5. Providers Service (`providers.service.ts`)
- `getProviders(filters)` - Get all providers
- `getProviderById(id)` - Get provider details
- `createProvider(data)` - Create provider
- `updateProvider(id, data)` - Update provider
- `verifyProvider(id, data)` - Verify provider
- `updateNetworkStatus(id, status)` - Update network status
- `addCredential(providerId, data)` - Add credential
- `getStatistics(providerId)` - Get provider stats

#### 6. Analytics Service (`analytics.service.ts`)
- `getDashboard()` - Get dashboard statistics
- `getClaimsByType(dateRange)` - Claims by type
- `getClaimsByProvider(dateRange)` - Claims by provider
- `getProcessingTimes(dateRange)` - Processing time metrics
- `getFraudRates(dateRange)` - Fraud detection rates
- `getApprovalRates(dateRange)` - Approval rates
- `getFinancialSummary(dateRange)` - Financial summary
- `getTrends(dateRange)` - Claim trends

#### 7. Pre-Authorization Service (`preauth.service.ts`)
- `getPreAuths(filters)` - Get pre-authorizations
- `getPreAuthById(id)` - Get pre-auth details
- `createPreAuth(data)` - Create pre-authorization
- `approvePreAuth(id, data)` - Approve pre-auth
- `denyPreAuth(id, reason)` - Deny pre-auth
- `analyzeCoverage(id)` - Analyze coverage
- `checkMedicalNecessity(id)` - Check medical necessity

#### 8. Notifications Service (`notifications.service.ts`)
- `getNotifications()` - Get user notifications
- `markAsRead(id)` - Mark notification as read
- `markAllAsRead()` - Mark all as read
- `deleteNotification(id)` - Delete notification
- `getUnreadCount()` - Get unread count

#### 9. Users Service (`users.service.ts`)
- `getUsers(filters)` - Get all users
- `getUserById(id)` - Get user details
- `updateUser(id, data)` - Update user
- `deleteUser(id)` - Delete user
- `toggleUserStatus(id, active)` - Activate/deactivate user

## WebSocket Integration

### Connection

WebSocket automatically connects when user logs in:

```typescript
// In AuthContext.tsx
const token = localStorage.getItem('accessToken');
socketClient.connect(token, queryClient);
```

### Events Listened

The WebSocket client listens for these server events:

1. **`notification:new`** - New notification received
2. **`claim:status_changed`** - Claim status updated
3. **`fraud:alert`** - New fraud alert
4. **`payment:processed`** - Payment processed
5. **`document:uploaded`** - Document uploaded

### Event Handling

Events automatically:
- Invalidate relevant React Query caches
- Trigger UI updates
- Show toast notifications

```typescript
// Example: Claim status changed
socket.on('claim:status_changed', (data) => {
  queryClient.invalidateQueries({ queryKey: ['claims'] });
  window.dispatchEvent(new CustomEvent('socket:claim_update', { detail: data }));
});
```

### Custom Hook

Use `useSocketEvents()` hook to listen for events in components:

```typescript
import { useSocketEvents } from '@/hooks/useSocket';

function MyComponent() {
  useSocketEvents(); // Automatically shows toasts for socket events
}
```

## React Query Integration

### Configuration

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,       // Data fresh for 1 minute
      refetchOnWindowFocus: false, // Don't refetch on window focus
      retry: 1,                    // Retry failed requests once
    },
  },
});
```

### Usage Pattern

```typescript
// Fetch data
const { data, isLoading, error, refetch } = useQuery({
  queryKey: ['claims', filters],
  queryFn: () => claimsService.getClaims(filters),
});

// Mutation
const { mutate, isPending } = useMutation({
  mutationFn: (data) => claimsService.approveClaim(claimId, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['claims'] });
    toast.success('Claim approved!');
  },
});
```

## Error Handling

### API Errors

All errors from axios interceptor are formatted:

```typescript
{
  message: string,
  status: number,
  data: any
}
```

### Toast Notifications

Using `sonner` for notifications:

```typescript
import { toast } from 'sonner';

toast.success('Operation successful');
toast.error('Operation failed');
toast.info('Information message');
toast.warning('Warning message');
```

## Type Safety

All API responses are typed using TypeScript interfaces in `src/types/index.ts`:

```typescript
import { Claim, User, Payment } from '@/types';

const claim: Claim = await claimsService.getClaimById(id);
```

## Running the Application

### 1. Start Backend
```bash
cd carebrew/insurance-portal/server
npm run start:dev
```

### 2. Start Frontend
```bash
cd carebrew/insurance-portal/client
npm run dev
```

### 3. Access Application
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- API Docs: `http://localhost:3001/api/docs`

## Testing the Integration

### 1. Test Authentication
1. Navigate to `http://localhost:5173/login`
2. Try password login
3. Try OTP login
4. Check tokens in localStorage
5. Verify WebSocket connection in browser DevTools

### 2. Test API Calls
1. Open browser DevTools > Network tab
2. Navigate to Dashboard
3. Check API requests to `/api/v1/analytics/dashboard`
4. Verify response format and data

### 3. Test WebSocket
1. Login to application
2. Open another browser tab with same user
3. Perform actions (create claim, etc.)
4. Verify real-time updates in first tab
5. Check toast notifications

## Common Issues & Solutions

### Issue 1: CORS Errors
**Solution:** Ensure backend has CORS enabled for `http://localhost:5173`

```typescript
// In backend main.ts
app.enableCors({
  origin: 'http://localhost:5173',
  credentials: true,
});
```

### Issue 2: WebSocket Connection Failed
**Solution:** Check WebSocket URL in `.env` and ensure backend WebSocket gateway is running

### Issue 3: 401 Unauthorized
**Solution:**
- Check if token is in localStorage
- Try logging out and logging in again
- Check token expiration

### Issue 4: API Response Format Mismatch
**Solution:** Ensure backend returns data in format:
```typescript
{
  success: true,
  data: { ... },
  timestamp: "2024-01-01T00:00:00.000Z"
}
```

## Next Steps

To complete the integration for remaining pages:

1. **Analytics Page** - Add charts using `analyticsService`
2. **FlaggedClaims Page** - Integrate with `fraudService`
3. **PaymentQueue Page** - Connect to `paymentsService`
4. **VerifiedHospitals Page** - Use `providersService`
5. **Settings Page** - Connect to `usersService` and `authService`

## Example: Integrating a New Page

```typescript
import { useQuery } from '@tanstack/react-query';
import { paymentsService } from '@/services/payments.service';

export default function PaymentQueue() {
  const { data, isLoading } = useQuery({
    queryKey: ['payments', 'queue'],
    queryFn: () => paymentsService.getQueue(),
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {data?.data.map(payment => (
        <PaymentCard key={payment.id} payment={payment} />
      ))}
    </div>
  );
}
```

## Security Considerations

1. **Token Storage:** Tokens stored in localStorage (consider httpOnly cookies for production)
2. **XSS Protection:** All user input sanitized
3. **CSRF Protection:** Enabled on backend
4. **Request Validation:** All requests validated using Zod schemas
5. **Rate Limiting:** Implemented on backend API

## Performance Optimization

1. **React Query Caching:** Reduces unnecessary API calls
2. **Lazy Loading:** Routes code-split automatically
3. **WebSocket:** Real-time updates without polling
4. **Pagination:** Large datasets paginated
5. **Debouncing:** Search queries debounced

## Monitoring

Monitor these metrics in production:

1. API response times
2. WebSocket connection stability
3. Authentication success rate
4. Query cache hit rate
5. Error rates by endpoint

---

**Last Updated:** 2024-01-24
**Version:** 1.0.0
