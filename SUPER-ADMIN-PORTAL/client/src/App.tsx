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
import { SystemConfiguration } from './pages/system-configuration/SystemConfiguration';
import { Register } from './pages/auth/Register';
import { RegisterHospital } from './pages/auth/RegisterHospital';
import { RegisterDoctor } from './pages/auth/RegisterDoctor';
import { ContentManagement } from './pages/content/ContentManagement';
import { SystemSettings } from './pages/settings/SystemSettings';
import { Treatments } from './pages/treatments/Treatments';
import { Analytics } from './pages/analytics/Analytics';
import { UserManagement } from './pages/user-management/UserManagement';
import { HospitalOnboarding } from './pages/hospital-onboarding/HospitalOnboarding';
import { BlockchainManagement } from './pages/blockchain/BlockchainManagement';
import { BillingRevenue } from './pages/billing/BillingRevenue';
import { ComplianceSecurity } from './pages/compliance/ComplianceSecurity';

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
                <Route path="user-management" element={<UserManagement />} />
                <Route path="hospital-onboarding" element={<HospitalOnboarding />} />
                <Route path="blockchain" element={<BlockchainManagement />} />
                <Route path="billing" element={<BillingRevenue />} />
                <Route path="patients" element={<PatientsList />} />
                <Route path="providers" element={<ProviderApproval />} />
                <Route path="treatments" element={<Treatments />} />
                <Route path="content" element={<ContentManagement />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<SystemSettings />} />
                <Route path="system-configuration" element={<SystemConfiguration />} />
                <Route path="compliance" element={<ComplianceSecurity />} />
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
