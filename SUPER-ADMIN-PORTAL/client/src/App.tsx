import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { RegisterHospital } from './pages/auth/RegisterHospital';
import { RegisterDoctor } from './pages/auth/RegisterDoctor';
import { Dashboard } from './pages/dashboard/Dashboard';
import { PatientsList } from './pages/patients/PatientsList';
import { ProviderApproval } from './pages/providers/ProviderApproval';
import { ContentManagement } from './pages/content/ContentManagement';
import { SystemSettings } from './pages/settings/SystemSettings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AdminAuthProvider>
          <Toaster position="top-right" richColors />
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register/hospital" element={<RegisterHospital />} />
            <Route path="/register/doctor" element={<RegisterDoctor />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="patients" element={<PatientsList />} />
              <Route path="providers" element={<ProviderApproval />} />
              <Route path="content" element={<ContentManagement />} />
              <Route path="settings" element={<SystemSettings />} />
              <Route
                path="treatments"
                element={
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold">Treatments Module</h2>
                    <p className="text-gray-600 mt-2">Coming soon...</p>
                  </div>
                }
              />
              <Route
                path="analytics"
                element={
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold">Analytics</h2>
                    <p className="text-gray-600 mt-2">Coming soon...</p>
                  </div>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AdminAuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
