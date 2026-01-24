# Setup Instructions for Backend Integration

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend API running on `http://localhost:3001`

## Installation Steps

### 1. Install Required Dependencies

The integration requires **axios** which is not currently installed. Run:

```bash
cd client
npm install axios
```

### 2. Environment Configuration

The `.env` file has been created with the following configuration:

```env
VITE_API_URL=http://localhost:3001/api/v1
```

If your backend runs on a different port or URL, update this file accordingly.

### 3. Verify Installation

After installing axios, verify the installation:

```bash
npm list axios
```

You should see axios listed in your dependencies.

## What Has Been Implemented

### Phase 1: API Client Setup ✅

1. **Environment Variables**
   - `client/.env` - Environment configuration
   - `client/.env.example` - Example environment file

2. **API Client** (`client/src/lib/api-client.ts`)
   - Axios instance with base URL configuration
   - Request interceptor for JWT token
   - Response interceptor for:
     - Unwrapping `{success, data}` structure
     - Automatic token refresh on 401
     - Error handling with toast notifications
     - Redirect to login on auth failure

3. **Auth Utilities** (`client/src/lib/auth.ts`)
   - Token management (get, set, clear)
   - User management
   - Authentication state check
   - Auth API calls (login, register, logout, etc.)

4. **Auth Context** (`client/src/contexts/AuthContext.tsx`)
   - Global auth state management
   - Login/logout functions
   - User state
   - Loading state
   - Automatic auth check on mount

### Phase 2: TanStack Query Hooks ✅

All hooks follow the same pattern:
- Query keys for cache management
- Queries for data fetching
- Mutations for data updates
- Automatic error handling with toasts
- Automatic cache invalidation

**Created Hook Files:**

1. `client/src/hooks/useAuth.ts` - Authentication hooks
2. `client/src/hooks/usePatients.ts` - Patient management hooks
3. `client/src/hooks/useHospitals.ts` - Hospital management hooks
4. `client/src/hooks/useTreatments.ts` - Treatment coordination hooks
5. `client/src/hooks/useTravel.ts` - Travel & logistics hooks
6. `client/src/hooks/useBilling.ts` - Billing & invoices hooks
7. `client/src/hooks/useMessages.ts` - Messaging hooks
8. `client/src/hooks/useAnalytics.ts` - Analytics & dashboard hooks
9. `client/src/hooks/useSettings.ts` - Settings & configuration hooks

**Created API Files:**

1. `client/src/api/auth.ts` - Auth API calls
2. `client/src/api/patients.ts` - Patient API calls
3. `client/src/api/hospitals.ts` - Hospital API calls
4. `client/src/api/treatments.ts` - Treatment API calls
5. `client/src/api/travel.ts` - Travel API calls
6. `client/src/api/billing.ts` - Billing API calls
7. `client/src/api/messages.ts` - Messages API calls
8. `client/src/api/analytics.ts` - Analytics API calls
9. `client/src/api/settings.ts` - Settings API calls

### Phase 3: TypeScript Types ✅

`client/src/types/api.ts` contains complete TypeScript definitions for:
- Patient types and DTOs
- Hospital types and DTOs
- Treatment types and DTOs
- Travel types and DTOs
- Billing types (Invoice, Payment, Commission)
- Message types and DTOs
- Analytics types
- Settings types
- Common types (Pagination, Error, etc.)

### Phase 4: Updated Configuration ✅

- `client/src/main.tsx` - Added AuthProvider wrapper
- `client/src/hooks/index.ts` - Export all hooks
- `client/src/api/index.ts` - Export all API functions

## Running the Application

### Development Mode

```bash
# Terminal 1: Start the backend
cd server
npm run dev

# Terminal 2: Start the frontend
cd client
npm run dev
```

The frontend will be available at `http://localhost:5173` (default Vite port).

## Usage Examples

### Using Hooks in Components

```typescript
import { usePatients, useCreatePatient } from '@/hooks';

function PatientsPage() {
  const { data, isLoading } = usePatients({ status: 'active' });
  const createPatient = useCreatePatient();

  const handleCreate = async (patientData) => {
    await createPatient.mutateAsync(patientData);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      {data?.data.map(patient => (
        <PatientCard key={patient.id} patient={patient} />
      ))}
    </div>
  );
}
```

### Using Auth Context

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

## Testing the Integration

1. **Install axios** (if not done):
   ```bash
   npm install axios
   ```

2. **Start the backend server** on port 3001

3. **Start the frontend**:
   ```bash
   npm run dev
   ```

4. **Test the integration** by:
   - Using hooks in existing pages
   - Checking browser console for API calls
   - Verifying data loads from backend
   - Testing mutations (create, update, delete)

## Next Steps

### Phase 3: Update Pages to Use Real API

Now that the infrastructure is ready, you can update pages to use the hooks:

1. **Dashboard** - Replace mock data with `useDashboardStats()`
2. **Patients List** - Replace mock data with `usePatients()`
3. **Add Patient** - Connect form to `useCreatePatient()`
4. **Hospitals** - Replace mock data with `useHospitals()`
5. **And so on...**

### Example: Updating Dashboard

```typescript
// Before
const stats = {
  totalPatients: 1234,
  activePatients: 456,
  // ... mock data
};

// After
import { useDashboardStats } from '@/hooks';

const { data: stats, isLoading } = useDashboardStats();

if (isLoading) return <LoadingSpinner />;
```

## Troubleshooting

### Issue: API calls fail with CORS error

**Solution**: Make sure your backend has CORS configured correctly:

```typescript
// In your backend (NestJS)
app.enableCors({
  origin: 'http://localhost:5173',
  credentials: true,
});
```

### Issue: Token not being sent with requests

**Solution**: Check that:
1. Token is stored in localStorage after login
2. API client interceptor is adding it to headers
3. `withCredentials: true` is set in axios config

### Issue: 401 errors not refreshing token

**Solution**: Verify that:
1. Refresh token is stored in localStorage
2. Backend `/auth/refresh-token` endpoint is working
3. Response interceptor is catching 401 errors

## Documentation

- **Integration Guide**: See `INTEGRATION_GUIDE.md` for detailed usage
- **API Types**: See `src/types/api.ts` for all TypeScript types
- **Hook Examples**: See each hook file for inline documentation

## Support

For issues or questions:
1. Check the `INTEGRATION_GUIDE.md` for detailed examples
2. Review the TypeScript types in `src/types/api.ts`
3. Check browser console for error messages
4. Verify backend API is running and accessible

## Summary

The backend integration is **complete and ready to use**. All infrastructure has been created:

- ✅ API client with interceptors
- ✅ Auth context and utilities
- ✅ 9 API layer files
- ✅ 9 TanStack Query hook files
- ✅ Complete TypeScript types
- ✅ Error handling
- ✅ Token management
- ✅ Cache invalidation

**Action Required**:
1. Install axios: `npm install axios`
2. Start using hooks in your components
3. Update pages one by one to replace mock data

Happy coding! 🚀
