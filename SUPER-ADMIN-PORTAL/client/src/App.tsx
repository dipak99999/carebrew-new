import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/auth/Login';
import { Dashboard } from './pages/dashboard/Dashboard';
import { PatientsList } from './pages/patients/PatientsList';
import { ProviderApproval } from './pages/providers/ProviderApproval';
import { Management } from './pages/management/Management';
import { Register } from './pages/auth/Register';
import { RegisterHospital } from './pages/auth/RegisterHospital';
import { RegisterDoctor } from './pages/auth/RegisterDoctor';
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
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AdminAuthProvider>
            <Toaster position="top-right" richColors />
            <Routes>
              <Route path="/login" element={<Login />} />
              {/* Protected full-screen forms — no sidebar, only accessible when logged in */}
              <Route path="/register" element={<ProtectedRoute><Register /></ProtectedRoute>} />
              <Route path="/register/hospital" element={<ProtectedRoute><RegisterHospital /></ProtectedRoute>} />
              <Route path="/register/doctor" element={<ProtectedRoute><RegisterDoctor /></ProtectedRoute>} />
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
                <Route
                  path="treatments"
                  element={
                    <div className="text-center py-12">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Treatments Module</h2>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">Coming soon...</p>
                    </div>
                  }
                />
                <Route
                  path="content"
                  element={
                    <div className="text-center py-12">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Content Management</h2>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">Coming soon...</p>
                    </div>
                  }
                />
                <Route path="content" element={<ContentManagement />} />
                <Route
                  path="analytics"
                  element={
                    <div className="text-center py-12">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h2>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">Coming soon...</p>
                    </div>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <div className="text-center py-12">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">Coming soon...</p>
                    </div>
                  }
                />
                <Route path="settings" element={<SystemSettings />} />
                {/* Management Route - Single page with tabs */}
                <Route path="management" element={<Management />} />
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AdminAuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
