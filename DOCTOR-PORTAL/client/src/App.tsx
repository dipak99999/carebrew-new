import { Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute, PublicRoute } from '@/components/ProtectedRoute'

// Auth Pages
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'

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
