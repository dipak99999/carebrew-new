import { Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

// Pages
import Dashboard from '@/pages/Dashboard'
import AllClaims from '@/pages/AllClaims'
import PendingClaims from '@/pages/PendingClaims'
import ApprovedClaims from '@/pages/ApprovedClaims'
import RejectedClaims from '@/pages/RejectedClaims'
import DisputedClaims from '@/pages/DisputedClaims'
import ClaimDetails from '@/pages/ClaimDetails'
import FlaggedClaims from '@/pages/FlaggedClaims'
import PaymentQueue from '@/pages/PaymentQueue'
import Analytics from '@/pages/Analytics'
import VerifiedHospitals from '@/pages/VerifiedHospitals'
import Settings from '@/pages/Settings'
import NotFound from '@/pages/NotFound'
import Login from '@/pages/Login'
import Register from '@/pages/Register'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Dashboard */}
          <Route path="/" element={<Dashboard />} />

        {/* Claims Management */}
        <Route path="/claims" element={<AllClaims />} />
        <Route path="/claims/pending" element={<PendingClaims />} />
        <Route path="/claims/approved" element={<ApprovedClaims />} />
        <Route path="/claims/rejected" element={<RejectedClaims />} />
        <Route path="/claims/disputed" element={<DisputedClaims />} />

        {/* Claim Verification */}
        <Route path="/verification" element={<AllClaims />} />
        <Route path="/verification/:id" element={<ClaimDetails />} />

        {/* Fraud Detection */}
        <Route path="/fraud" element={<FlaggedClaims />} />
        <Route path="/fraud/flagged" element={<FlaggedClaims />} />
        <Route path="/fraud/duplicates" element={<FlaggedClaims />} />
        <Route path="/fraud/anomalies" element={<FlaggedClaims />} />
        <Route path="/fraud/investigation" element={<FlaggedClaims />} />

        {/* Payments */}
        <Route path="/payments" element={<PaymentQueue />} />
        <Route path="/payments/queue" element={<PaymentQueue />} />
        <Route path="/payments/history" element={<PaymentQueue />} />

        {/* Analytics */}
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/analytics/claims" element={<Analytics />} />
        <Route path="/analytics/fraud" element={<Analytics />} />
        <Route path="/analytics/processing" element={<Analytics />} />
        <Route path="/analytics/cost" element={<Analytics />} />

        {/* Provider Network */}
        <Route path="/providers" element={<VerifiedHospitals />} />
        <Route path="/providers/hospitals" element={<VerifiedHospitals />} />
        <Route path="/providers/doctors" element={<VerifiedHospitals />} />
        <Route path="/providers/network" element={<VerifiedHospitals />} />

        {/* Settings */}
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/profile" element={<Settings />} />
        <Route path="/settings/users" element={<Settings />} />
        <Route path="/settings/rules" element={<Settings />} />
        <Route path="/settings/api" element={<Settings />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
