# Command Reference - Quick Copy-Paste Guide

## Installation

```bash
# Install axios (REQUIRED)
cd client
npm install axios

# Optional: Install React Query DevTools
npm install @tanstack/react-query-devtools
```

## Development

```bash
# Start backend server (Terminal 1)
cd server
npm run dev

# Start frontend (Terminal 2)
cd client
npm run dev
```

## Common Import Patterns

### Import Hooks
```typescript
// Import specific hooks
import { usePatients, useCreatePatient } from '@/hooks';

// Import auth hook
import { useAuth } from '@/contexts/AuthContext';

// Import types
import type { Patient, PatientFilters } from '@/types/api';
```

### Use in Components
```typescript
// Fetch data
const { data, isLoading, isError } = usePatients();

// Mutations
const createPatient = useCreatePatient();
await createPatient.mutateAsync(patientData);

// Auth
const { user, login, logout } = useAuth();
```

## Code Snippets

### 1. Basic Query Hook Usage
```typescript
import { usePatients } from '@/hooks';

function PatientsPage() {
  const { data, isLoading, isError, error } = usePatients();

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data?.data.map(patient => (
        <div key={patient.id}>{patient.name}</div>
      ))}
    </div>
  );
}
```

### 2. Query with Filters
```typescript
const [filters, setFilters] = useState({
  status: 'active',
  page: 1,
  limit: 10
});

const { data } = usePatients(filters);
```

### 3. Mutation Usage
```typescript
const createPatient = useCreatePatient();

const handleSubmit = async (formData) => {
  try {
    await createPatient.mutateAsync(formData);
    // Success toast shown automatically
    // Navigate or update UI
  } catch (error) {
    // Error toast shown automatically
  }
};

// In JSX
<button
  onClick={handleSubmit}
  disabled={createPatient.isPending}
>
  {createPatient.isPending ? 'Creating...' : 'Create Patient'}
</button>
```

### 4. Auth Protected Component
```typescript
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

function ProtectedPage() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return <div>Welcome {user?.name}</div>;
}
```

### 5. Login Form
```typescript
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    try {
      await login({ email, password });
      navigate('/');
    } catch (error) {
      // Error handled by context
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      handleLogin(
        formData.get('email') as string,
        formData.get('password') as string
      );
    }}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### 6. Pagination
```typescript
const [page, setPage] = useState(1);
const { data } = usePatients({ page, limit: 10 });

return (
  <div>
    {/* Data */}
    {data?.data.map(...)}

    {/* Pagination */}
    <div>
      <button
        onClick={() => setPage(p => p - 1)}
        disabled={page === 1}
      >
        Previous
      </button>
      <span>Page {page} of {data?.pagination.totalPages}</span>
      <button
        onClick={() => setPage(p => p + 1)}
        disabled={page === data?.pagination.totalPages}
      >
        Next
      </button>
    </div>
  </div>
);
```

### 7. File Upload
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

### 8. Search with Debounce
```typescript
import { useState, useEffect } from 'react';
import { usePatients } from '@/hooks';

function SearchablePatientList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data } = usePatients({ search: debouncedQuery });

  return (
    <div>
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search patients..."
      />
      {data?.data.map(...)}
    </div>
  );
}
```

### 9. Optimistic Update
```typescript
import { useUpdatePatient } from '@/hooks';
import { useQueryClient } from '@tanstack/react-query';
import { patientKeys } from '@/hooks/usePatients';

function PatientCard({ patient }) {
  const queryClient = useQueryClient();
  const updatePatient = useUpdatePatient();

  const handleStatusChange = async (newStatus: string) => {
    await updatePatient.mutateAsync(
      { id: patient.id, data: { status: newStatus } },
      {
        onMutate: async (variables) => {
          // Cancel outgoing queries
          await queryClient.cancelQueries({
            queryKey: patientKeys.detail(patient.id)
          });

          // Snapshot previous value
          const previous = queryClient.getQueryData(
            patientKeys.detail(patient.id)
          );

          // Optimistically update
          queryClient.setQueryData(
            patientKeys.detail(patient.id),
            { ...patient, status: newStatus }
          );

          return { previous };
        },
        onError: (err, variables, context) => {
          // Rollback on error
          queryClient.setQueryData(
            patientKeys.detail(patient.id),
            context?.previous
          );
        },
      }
    );
  };

  return (
    <div>
      <select onChange={(e) => handleStatusChange(e.target.value)}>
        <option value="inquiry">Inquiry</option>
        <option value="in_treatment">In Treatment</option>
        <option value="completed">Completed</option>
      </select>
    </div>
  );
}
```

### 10. Dependent Queries
```typescript
// First get patient
const { data: patient } = usePatient(patientId);

// Then get patient's documents (only when patient is loaded)
const { data: documents } = usePatientDocuments(patient?.id);

// Only fetch documents if patient exists
const { data: documents } = useQuery({
  queryKey: ['documents', patientId],
  queryFn: () => getPatientDocuments(patientId),
  enabled: !!patient,
});
```

## Testing Commands

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Build Commands

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run type-check
```

## Git Commands

```bash
# Check status
git status

# Add all changes
git add .

# Commit
git commit -m "Add backend integration"

# Push
git push origin main
```

## Troubleshooting Commands

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite

# Check for TypeScript errors
npx tsc --noEmit

# Check for ESLint errors
npm run lint
```

## Environment Variables

```bash
# View current environment
echo $VITE_API_URL

# Set environment variable (Linux/Mac)
export VITE_API_URL=http://localhost:3001/api/v1

# Set environment variable (Windows)
set VITE_API_URL=http://localhost:3001/api/v1
```

## Package Management

```bash
# Check installed version
npm list axios

# Update package
npm update axios

# Install specific version
npm install axios@1.6.0

# Remove package
npm uninstall axios
```

## Useful Aliases (Add to .bashrc or .zshrc)

```bash
# Backend and frontend together
alias dev-all="cd server && npm run dev & cd ../client && npm run dev"

# Backend only
alias dev-backend="cd server && npm run dev"

# Frontend only
alias dev-frontend="cd client && npm run dev"
```

## React Query DevTools (Optional)

```typescript
// Add to main.tsx after installing devtools
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider defaultTheme="light" storageKey="agency-portal-theme">
            <App />
            <Toaster position="top-right" richColors />
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>,
)
```

## Common Debugging

```typescript
// Log query cache
import { useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();
console.log(queryClient.getQueryCache().getAll());

// Check auth state
const { user, isAuthenticated } = useAuth();
console.log({ user, isAuthenticated });

// Check if token exists
console.log('Access Token:', localStorage.getItem('accessToken'));
console.log('Refresh Token:', localStorage.getItem('refreshToken'));

// Check API base URL
import apiClient from '@/lib/api-client';
console.log('API Base URL:', apiClient.defaults.baseURL);
```

## Production Environment

```bash
# Set production API URL
VITE_API_URL=https://api.carebrew.com/api/v1

# Build for production
npm run build

# Deploy (example with Vercel)
vercel deploy
```

## Quick Reference

| Task | Command |
|------|---------|
| Install axios | `npm install axios` |
| Start dev server | `npm run dev` |
| Build for production | `npm run build` |
| Run tests | `npm test` |
| Type check | `npx tsc --noEmit` |
| Lint code | `npm run lint` |

## Documentation Links

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Axios Docs](https://axios-http.com/docs/intro)
- [React Router Docs](https://reactrouter.com)
- [TypeScript Docs](https://www.typescriptlang.org/docs)

## Support

For issues:
1. Check browser console for errors
2. Verify backend is running
3. Check network tab in DevTools
4. Verify environment variables
5. Clear cache and rebuild

Happy coding! 🚀
