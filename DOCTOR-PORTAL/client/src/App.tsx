import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuth } from '@/contexts/AuthContext'

// Auth Pages
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import ForgotPassword from '@/pages/auth/ForgotPassword'

// App Pages
import Dashboard from '@/pages/Dashboard'
import PatientCases from '@/pages/PatientCases'
import CaseDetails from '@/pages/CaseDetails'
import TreatmentPlans from '@/pages/TreatmentPlans'
import CreateTreatmentPlan from '@/pages/CreateTreatmentPlan'
import PatientRecords from '@/pages/PatientRecords'
import Messages from '@/pages/Messages'
import Schedule from '@/pages/Schedule'
import Credentials from '@/pages/Credentials'
import Settings from '@/pages/Settings'
import Notifications from '@/pages/Notifications'
import NotFound from '@/pages/NotFound'

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F1D18]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Public Route Component (redirect to home if already authenticated)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F1D18]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />

      {/* Protected App Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/notifications" element={<Notifications />} />

        {/* Patient Cases */}
        <Route path="/cases" element={<PatientCases />} />
        <Route path="/cases/new" element={<PatientCases />} />
        <Route path="/cases/:id" element={<CaseDetails />} />

        {/* Treatment Plans */}
        <Route path="/treatments" element={<TreatmentPlans />} />
        <Route path="/treatments/create" element={<CreateTreatmentPlan />} />
        <Route path="/treatments/templates" element={<TreatmentPlans />} />
        <Route path="/treatments/:id" element={<CreateTreatmentPlan />} />

        {/* Patient Records */}
        <Route path="/records" element={<PatientRecords />} />

        {/* Communication */}
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:id" element={<Messages />} />

        {/* Schedule */}
        <Route path="/schedule" element={<Schedule />} />

        {/* Credentials */}
        <Route path="/credentials" element={<Credentials />} />

        {/* Settings */}
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
