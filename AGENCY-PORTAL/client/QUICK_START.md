# Quick Start Guide - Backend Integration

## Installation (1 minute)

```bash
cd client
npm install axios
```

## Basic Usage

### 1. Import and Use Hooks

```typescript
import { usePatients, useCreatePatient } from '@/hooks';

function Component() {
  const { data, isLoading } = usePatients();
  const createPatient = useCreatePatient();

  if (isLoading) return <div>Loading...</div>;

  return <div>{/* Your UI */}</div>;
}
```

### 2. Use Auth Context

```typescript
import { useAuth } from '@/contexts/AuthContext';

function Component() {
  const { user, login, logout } = useAuth();

  const handleLogin = () => {
    login({ email: 'test@example.com', password: 'password' });
  };

  return <button onClick={handleLogin}>Login</button>;
}
```

## Available Hooks

### Authentication
- `useLogin()` - Login user
- `useRegister()` - Register new user
- `useLogout()` - Logout user
- `useMe()` - Get current user
- `useUpdateProfile()` - Update user profile
- `useChangePassword()` - Change password

### Patients
- `usePatients(filters)` - Get all patients
- `usePatient(id)` - Get single patient
- `useCreatePatient()` - Create patient
- `useUpdatePatient()` - Update patient
- `useDeletePatient()` - Delete patient
- `useAssignCoordinator()` - Assign coordinator

### Hospitals
- `useHospitals(filters)` - Get all hospitals
- `useHospital(id)` - Get single hospital
- `useCreateHospital()` - Create hospital
- `useUpdateHospital()` - Update hospital
- `useSendHospitalInquiry()` - Send inquiry

### Treatments
- `useTreatments(filters)` - Get all treatments
- `useTreatment(id)` - Get single treatment
- `useCreateTreatment()` - Create treatment
- `useSendProposal()` - Send treatment proposal
- `useApproveProposal()` - Approve proposal

### Travel
- `useTravelItems(filters)` - Get all travel items
- `usePatientItinerary(patientId)` - Get patient itinerary
- `useCreateTravelItem()` - Create travel item
- `useConfirmTravelItem()` - Confirm booking

### Billing
- `useInvoices(filters)` - Get all invoices
- `useCreateInvoice()` - Create invoice
- `useSendInvoice()` - Send invoice
- `useMarkInvoicePaid()` - Mark as paid
- `usePayments(filters)` - Get payments
- `useCommissions(filters)` - Get commissions

### Messages
- `useMessages(filters)` - Get all messages
- `useSendMessage()` - Send message
- `useBroadcastMessage()` - Broadcast to multiple
- `useUnreadCount()` - Get unread count

### Analytics
- `useDashboardStats()` - Dashboard statistics
- `usePatientAnalytics()` - Patient analytics
- `useHospitalPerformance()` - Hospital performance
- `useRevenueAnalytics()` - Revenue analytics

### Settings
- `useAgencyProfile()` - Get agency profile
- `useUpdateAgencyProfile()` - Update profile
- `useTeamMembers()` - Get team members
- `useCreateTeamMember()` - Add team member

## Common Patterns

### Query with Filters
```typescript
const { data } = usePatients({
  status: 'active',
  country: 'Thailand',
  page: 1,
  limit: 10,
});
```

### Mutation with Success Handling
```typescript
const createPatient = useCreatePatient();

const handleSubmit = async (data) => {
  await createPatient.mutateAsync(data);
  // Auto toast on success
  // Auto cache invalidation
  // Auto redirect or state update
};
```

### Loading States
```typescript
const { data, isLoading, isError, error } = usePatients();

if (isLoading) return <LoadingSpinner />;
if (isError) return <ErrorMessage message={error.message} />;
return <DataDisplay data={data} />;
```

## File Structure

```
src/
├── api/          # Raw API calls (don't use directly)
├── hooks/        # TanStack Query hooks (use these!)
├── lib/
│   ├── api-client.ts    # Axios instance
│   └── auth.ts          # Auth utilities
├── contexts/
│   └── AuthContext.tsx  # Auth state
└── types/
    └── api.ts           # TypeScript types
```

## Environment

Update `.env` if your API runs on a different URL:

```env
VITE_API_URL=http://localhost:3001/api/v1
```

## That's It!

You're ready to start using the backend API in your components.

For detailed documentation, see:
- `INTEGRATION_GUIDE.md` - Comprehensive guide
- `SETUP.md` - Setup instructions
- `src/types/api.ts` - All TypeScript types

Happy coding! 🚀
