# Quick Start Guide - Frontend-Backend Integration

## Prerequisites

- Backend running at `http://localhost:3001`
- Node.js and npm installed

## Setup (5 minutes)

### 1. Install Dependencies
```bash
cd carebrew/insurance-portal/client
npm install
```

Dependencies installed:
- ✅ axios
- ✅ socket.io-client
- ✅ All existing dependencies (React Query, React Router, etc.)

### 2. Environment Variables

Already configured in `.env`:
```env
VITE_API_URL=http://localhost:3001/api/v1
VITE_WS_URL=ws://localhost:3001
```

### 3. Start Development Server
```bash
npm run dev
```

Application will open at: `http://localhost:5173`

## Testing the Integration

### Test 1: Authentication

**Register a new account:**
1. Go to `http://localhost:5173/register`
2. Fill in the form:
   - Email: test@example.com
   - Password: password123
   - First Name: John
   - Last Name: Doe
   - Role: Claims Processor
3. Click "Create Account"
4. Should redirect to dashboard automatically

**Login with password:**
1. Go to `http://localhost:5173/login`
2. Click "Password" tab
3. Enter email and password
4. Click "Sign In"

**Login with OTP:**
1. Go to `http://localhost:5173/login`
2. Click "OTP" tab
3. Enter email
4. Click "Send OTP"
5. Check email for OTP
6. Enter OTP and verify

### Test 2: Dashboard API Integration

1. Login successfully
2. Dashboard should load with real data from backend
3. Open browser DevTools > Network tab
4. Should see request to `/api/v1/analytics/dashboard`
5. Verify KPI cards show live data

### Test 3: Claims API Integration

1. Navigate to "All Claims" from sidebar
2. Should see claims fetched from backend
3. Try filtering by status
4. Try searching for claims
5. Click on a claim to view details

### Test 4: WebSocket Real-Time Updates

1. Open application in two browser tabs
2. Login with same user in both
3. In tab 1, perform an action (if backend supports it)
4. Tab 2 should show real-time update
5. Check for toast notification

### Test 5: Token Refresh

1. Login and wait for access token to expire (or manually remove it)
2. Make any API call
3. Should automatically refresh token and retry request
4. No need to login again

## File Structure Created

```
client/
├── .env                              ✅ Environment variables
├── src/
│   ├── components/
│   │   └── auth/
│   │       └── ProtectedRoute.tsx    ✅ Route protection
│   ├── contexts/
│   │   └── AuthContext.tsx           ✅ Auth state management
│   ├── hooks/
│   │   └── useSocket.ts              ✅ WebSocket events hook
│   ├── lib/
│   │   ├── api-client.ts             ✅ Axios with interceptors
│   │   └── socket-client.ts          ✅ WebSocket client
│   ├── pages/
│   │   ├── Login.tsx                 ✅ Login page
│   │   └── Register.tsx              ✅ Register page
│   ├── services/
│   │   ├── analytics.service.ts      ✅ Analytics API
│   │   ├── auth.service.ts           ✅ Auth API
│   │   ├── claims.service.ts         ✅ Claims API
│   │   ├── fraud.service.ts          ✅ Fraud API
│   │   ├── notifications.service.ts  ✅ Notifications API
│   │   ├── payments.service.ts       ✅ Payments API
│   │   ├── preauth.service.ts        ✅ Pre-auth API
│   │   ├── providers.service.ts      ✅ Providers API
│   │   ├── users.service.ts          ✅ Users API
│   │   └── index.ts                  ✅ Service exports
│   └── types/
│       └── index.ts                  ✅ TypeScript types
└── INTEGRATION.md                    ✅ Full documentation
```

## API Services Available

Import and use in your components:

```typescript
import {
  authService,
  claimsService,
  fraudService,
  paymentsService,
  providersService,
  analyticsService,
  preauthService,
  notificationsService,
  usersService
} from '@/services';
```

## Common Usage Patterns

### Fetch Data
```typescript
import { useQuery } from '@tanstack/react-query';
import { claimsService } from '@/services';

const { data, isLoading } = useQuery({
  queryKey: ['claims'],
  queryFn: () => claimsService.getClaims(),
});
```

### Mutate Data
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { claimsService } from '@/services';

const queryClient = useQueryClient();

const { mutate } = useMutation({
  mutationFn: (data) => claimsService.approveClaim(id, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['claims'] });
  },
});
```

### Use Auth Context
```typescript
import { useAuth } from '@/contexts/AuthContext';

const { user, isAuthenticated, login, logout } = useAuth();
```

### Listen to Socket Events
```typescript
import { useSocketEvents } from '@/hooks/useSocket';

function MyComponent() {
  useSocketEvents(); // Auto-shows toasts for socket events
}
```

## Pages Status

| Page | Status | Notes |
|------|--------|-------|
| Login | ✅ Complete | Password + OTP login |
| Register | ✅ Complete | Full registration form |
| Dashboard | ✅ Integrated | Using analytics API |
| All Claims | ✅ Integrated | Using claims API |
| Pending Claims | ⚠️ Partial | Uses same component as All Claims |
| Approved Claims | ⚠️ Partial | Uses same component as All Claims |
| Rejected Claims | ⚠️ Partial | Uses same component as All Claims |
| Disputed Claims | ⚠️ Partial | Uses same component as All Claims |
| Claim Details | 🔄 Ready | Just needs API integration |
| Flagged Claims | 🔄 Ready | Just needs fraud API |
| Payment Queue | 🔄 Ready | Just needs payments API |
| Analytics | 🔄 Ready | Just needs analytics charts |
| Verified Hospitals | 🔄 Ready | Just needs providers API |
| Settings | 🔄 Ready | Just needs users API |

## Integrating Remaining Pages

### Example: PaymentQueue

```typescript
// In PaymentQueue.tsx
import { useQuery } from '@tanstack/react-query';
import { paymentsService } from '@/services';

export default function PaymentQueue() {
  const { data, isLoading } = useQuery({
    queryKey: ['payments', 'queue'],
    queryFn: async () => {
      const response = await paymentsService.getQueue();
      return response.data;
    },
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {data?.map(payment => (
        <PaymentCard key={payment.id} payment={payment} />
      ))}
    </div>
  );
}
```

### Example: FlaggedClaims

```typescript
// In FlaggedClaims.tsx
import { useQuery } from '@tanstack/react-query';
import { fraudService } from '@/services';

export default function FlaggedClaims() {
  const { data, isLoading } = useQuery({
    queryKey: ['fraud', 'alerts'],
    queryFn: async () => {
      const response = await fraudService.getAlerts();
      return response.data;
    },
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {data?.map(alert => (
        <AlertCard key={alert.id} alert={alert} />
      ))}
    </div>
  );
}
```

## Troubleshooting

### Backend not responding
```bash
# Check backend is running
curl http://localhost:3001/api/v1/health

# Or visit in browser
open http://localhost:3001/api/docs
```

### CORS errors
Ensure backend CORS is configured for `http://localhost:5173`

### WebSocket not connecting
Check browser console for WebSocket errors. Ensure backend WebSocket gateway is running.

### Token expired
Logout and login again. Auto-refresh should handle this, but manual refresh may be needed during development.

## Next Steps

1. ✅ Backend running at http://localhost:3001
2. ✅ Frontend running at http://localhost:5173
3. ✅ Can login and register users
4. ✅ Dashboard shows real data
5. ✅ Claims page fetches from API

**To complete:**
- Integrate remaining pages (Analytics, Payments, etc.)
- Add loading states and error handling
- Implement all CRUD operations
- Test all WebSocket events
- Add comprehensive error boundaries

## Support

For detailed documentation, see:
- `INTEGRATION.md` - Full integration guide
- Backend API docs: `http://localhost:3001/api/docs`
- React Query docs: https://tanstack.com/query
- Socket.io docs: https://socket.io/docs/v4/

---

**Quick Reference:**
- Login URL: http://localhost:5173/login
- Dashboard: http://localhost:5173/
- Backend API: http://localhost:3001/api/v1
- API Docs: http://localhost:3001/api/docs
