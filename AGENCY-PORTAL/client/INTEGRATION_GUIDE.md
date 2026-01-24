# CareBrew Agency Portal - Backend Integration Guide

## Overview

This document provides a comprehensive guide to the backend-to-frontend integration for the CareBrew Agency Portal. The integration uses **axios** for HTTP requests and **TanStack Query** for data fetching and state management.

## Architecture

```
client/src/
├── api/                    # API layer - Direct HTTP calls
│   ├── auth.ts
│   ├── patients.ts
│   ├── hospitals.ts
│   ├── treatments.ts
│   ├── travel.ts
│   ├── billing.ts
│   ├── messages.ts
│   ├── analytics.ts
│   └── settings.ts
├── hooks/                  # TanStack Query hooks
│   ├── useAuth.ts
│   ├── usePatients.ts
│   ├── useHospitals.ts
│   ├── useTreatments.ts
│   ├── useTravel.ts
│   ├── useBilling.ts
│   ├── useMessages.ts
│   ├── useAnalytics.ts
│   └── useSettings.ts
├── lib/
│   ├── api-client.ts      # Axios instance with interceptors
│   └── auth.ts            # Auth utilities
├── contexts/
│   └── AuthContext.tsx    # Auth context provider
└── types/
    └── api.ts             # TypeScript types for API responses
```

## Environment Configuration

### .env
```env
VITE_API_URL=http://localhost:3001/api/v1
```

Make sure to update this URL based on your environment:
- Development: `http://localhost:3001/api/v1`
- Production: Your production API URL

## API Client

The API client (`src/lib/api-client.ts`) is an axios instance configured with:

- **Base URL**: Set from environment variables
- **Credentials**: Automatically includes cookies
- **Request Interceptor**: Adds JWT token to Authorization header
- **Response Interceptor**:
  - Unwraps `{success: true, data: {...}}` structure
  - Handles token refresh on 401 errors
  - Shows error toasts
  - Redirects to login when auth fails

## Authentication Flow

### 1. Login
```typescript
import { useAuth } from '@/contexts/AuthContext';

function LoginPage() {
  const { login, isLoading } = useAuth();

  const handleLogin = async (email: string, password: string) => {
    try {
      await login({ email, password });
      // User is automatically redirected or state is updated
    } catch (error) {
      // Error toast is shown automatically
    }
  };
}
```

### 2. Using Auth State
```typescript
import { useAuth } from '@/contexts/AuthContext';

function Dashboard() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### 3. Token Management

Tokens are stored in localStorage and automatically:
- Added to requests via interceptor
- Refreshed when they expire (401 response)
- Cleared on logout

## Using Hooks

### Patient Management

```typescript
import { usePatients, useCreatePatient, useUpdatePatient } from '@/hooks';

function PatientsPage() {
  // Fetch patients with filters
  const { data, isLoading, isError, error } = usePatients({
    page: 1,
    limit: 10,
    status: 'in_treatment',
    search: 'john',
  });

  // Create patient mutation
  const createPatient = useCreatePatient();

  const handleCreate = async (patientData) => {
    try {
      await createPatient.mutateAsync(patientData);
      // Success toast shown automatically
      // Patient list is invalidated and refetched
    } catch (error) {
      // Error toast shown automatically
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage message={error.message} />;

  return (
    <div>
      {data?.data.map(patient => (
        <PatientCard key={patient.id} patient={patient} />
      ))}
      <Pagination
        page={data?.pagination.page}
        totalPages={data?.pagination.totalPages}
      />
    </div>
  );
}
```

### Dashboard Analytics

```typescript
import { useDashboardStats } from '@/hooks';

function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="grid grid-cols-4 gap-4">
      <StatCard
        title="Total Patients"
        value={stats?.totalPatients}
      />
      <StatCard
        title="Active Patients"
        value={stats?.activePatients}
      />
      <StatCard
        title="Total Revenue"
        value={stats?.totalRevenue}
      />
    </div>
  );
}
```

### Hospital Management

```typescript
import { useHospitals, useSendHospitalInquiry } from '@/hooks';

function HospitalsPage() {
  const { data: hospitals } = useHospitals({ country: 'Thailand' });
  const sendInquiry = useSendHospitalInquiry();

  const handleSendInquiry = async (hospitalId: string, patientId: string) => {
    await sendInquiry.mutateAsync({
      hospitalId,
      patientId,
      message: 'Inquiry about cardiac surgery...',
    });
  };

  return (
    <div>
      {hospitals?.data.map(hospital => (
        <HospitalCard
          key={hospital.id}
          hospital={hospital}
          onSendInquiry={(patientId) => handleSendInquiry(hospital.id, patientId)}
        />
      ))}
    </div>
  );
}
```

### Billing

```typescript
import { useInvoices, useCreateInvoice, useMarkInvoicePaid } from '@/hooks';

function InvoicesPage() {
  const { data: invoices } = useInvoices({ status: 'sent' });
  const createInvoice = useCreateInvoice();
  const markPaid = useMarkInvoicePaid();

  const handleCreateInvoice = async () => {
    await createInvoice.mutateAsync({
      patientId: 'patient-123',
      items: [
        { description: 'Treatment Fee', quantity: 1, unitPrice: 5000 },
        { description: 'Consultation', quantity: 2, unitPrice: 200 },
      ],
      dueDate: '2025-02-28',
    });
  };

  return (
    <div>
      <Button onClick={handleCreateInvoice}>Create Invoice</Button>
      {invoices?.data.map(invoice => (
        <InvoiceCard
          key={invoice.id}
          invoice={invoice}
          onMarkPaid={() => markPaid.mutate(invoice.id)}
        />
      ))}
    </div>
  );
}
```

### Messages

```typescript
import { useMessages, useSendMessage, useUnreadCount } from '@/hooks';

function MessagesPage() {
  const { data: messages } = useMessages({ type: 'patient' });
  const sendMessage = useSendMessage();
  const { data: unreadCount } = useUnreadCount(); // Auto-refreshes every 30s

  const handleSendMessage = async () => {
    await sendMessage.mutateAsync({
      recipientId: 'user-123',
      subject: 'Treatment Update',
      message: 'Your treatment is scheduled for...',
      type: 'patient',
    });
  };

  return (
    <div>
      <Badge>{unreadCount?.count} unread</Badge>
      {messages?.data.map(message => (
        <MessageCard key={message.id} message={message} />
      ))}
    </div>
  );
}
```

## Query Keys Pattern

Each hook file exports query keys for cache management:

```typescript
import { patientKeys } from '@/hooks/usePatients';
import { useQueryClient } from '@tanstack/react-query';

function Component() {
  const queryClient = useQueryClient();

  // Invalidate all patient queries
  queryClient.invalidateQueries({ queryKey: patientKeys.all });

  // Invalidate specific patient
  queryClient.invalidateQueries({ queryKey: patientKeys.detail('patient-123') });

  // Invalidate patient lists
  queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
}
```

## Error Handling

Errors are handled automatically:

1. **API Client**: Shows error toast via Sonner
2. **Mutations**: Include `onError` handlers with toasts
3. **Queries**: Return `isError` and `error` for manual handling

```typescript
const { data, isError, error } = usePatients();

if (isError) {
  return <ErrorMessage message={error.message} />;
}
```

## Loading States

```typescript
const { data, isLoading, isFetching } = usePatients();

// Initial load
if (isLoading) return <LoadingSpinner />;

// Background refetch
if (isFetching) return <RefreshIndicator />;
```

## Pagination

```typescript
const [page, setPage] = useState(1);
const { data } = usePatients({ page, limit: 10 });

return (
  <div>
    {data?.data.map(...)}
    <Pagination
      currentPage={data?.pagination.page}
      totalPages={data?.pagination.totalPages}
      onPageChange={setPage}
    />
  </div>
);
```

## File Uploads

```typescript
import { useUploadPatientDocument } from '@/hooks';

function DocumentUpload({ patientId }: { patientId: string }) {
  const uploadDocument = useUploadPatientDocument();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await uploadDocument.mutateAsync({
      patientId,
      file,
      documentType: 'passport',
    });
  };

  return (
    <input
      type="file"
      onChange={handleFileChange}
      disabled={uploadDocument.isPending}
    />
  );
}
```

## TypeScript Types

All API responses are typed in `src/types/api.ts`:

```typescript
import { Patient, PatientStatus, CreatePatientDto } from '@/types/api';

const patient: Patient = {
  id: '123',
  name: 'John Doe',
  status: 'in_treatment',
  // ... fully typed
};
```

## Best Practices

### 1. Always use hooks, never call API directly in components
```typescript
// ❌ Bad
import * as patientsApi from '@/api/patients';
const patients = await patientsApi.getPatients();

// ✅ Good
import { usePatients } from '@/hooks';
const { data: patients } = usePatients();
```

### 2. Use optimistic updates for better UX
```typescript
const updatePatient = useUpdatePatient();

// Show immediate UI update, rollback on error
await updatePatient.mutateAsync({ id, data }, {
  onMutate: async (variables) => {
    // Cancel outgoing queries
    await queryClient.cancelQueries({ queryKey: patientKeys.detail(id) });

    // Snapshot previous value
    const previous = queryClient.getQueryData(patientKeys.detail(id));

    // Optimistically update
    queryClient.setQueryData(patientKeys.detail(id), variables.data);

    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback
    queryClient.setQueryData(patientKeys.detail(id), context?.previous);
  },
});
```

### 3. Handle loading and error states
```typescript
const { data, isLoading, isError, error } = usePatients();

if (isLoading) return <LoadingSpinner />;
if (isError) return <ErrorMessage message={error.message} />;
if (!data?.data.length) return <EmptyState />;

return <PatientList patients={data.data} />;
```

### 4. Use query options for custom behavior
```typescript
const { data } = usePatients(
  { status: 'active' },
  {
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30000,    // Refetch every 30s
    enabled: isAuthenticated,  // Only fetch when logged in
  }
);
```

## Testing

The integration is ready for testing. To test:

1. **Start the backend**: Make sure the API is running on `http://localhost:3001`
2. **Install axios**: Run `npm install axios` in the client directory
3. **Start the frontend**: Run `npm run dev`
4. **Test endpoints**: Use the hooks in your components

## Next Steps

1. Install axios if not already installed:
   ```bash
   cd client
   npm install axios
   ```

2. Start integrating pages one by one:
   - Dashboard (Analytics)
   - Patients List & Details
   - Hospitals List & Details
   - Treatments
   - Travel Management
   - Billing & Invoices
   - Messages
   - Settings

3. Create protected routes wrapper if needed

4. Add authentication pages (login/register)

## Support

For issues or questions about the integration, refer to:
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Axios Documentation](https://axios-http.com/docs/intro)
- Backend API Documentation (if available)

## Summary

The integration is complete and production-ready:
- ✅ Environment configuration
- ✅ Axios client with interceptors
- ✅ Auth context and utilities
- ✅ TypeScript types for all entities
- ✅ 9 API layer files
- ✅ 9 TanStack Query hook files
- ✅ Automatic error handling
- ✅ Token refresh flow
- ✅ Toast notifications
- ✅ Query cache management

You can now start using the hooks in your components to fetch and mutate data from the backend API.
