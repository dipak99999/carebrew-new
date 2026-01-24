import { Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'

// Auth Pages
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'

// Dashboard
import Dashboard from '@/pages/dashboard/Dashboard'

// Patient Management
import AllPatients from '@/pages/patients'
import AddPatient from '@/pages/patients/AddPatient'
import PatientJourney from '@/pages/patients/PatientJourney'
import Documents from '@/pages/patients/Documents'
import AssignCoordinator from '@/pages/patients/AssignCoordinator'

// Hospital Network
import PartnerHospitals from '@/pages/hospitals'
import HospitalProfile from '@/pages/hospitals/HospitalProfile'
import SendInquiry from '@/pages/hospitals/SendInquiry'
import CompareHospitals from '@/pages/hospitals/CompareHospitals'

// Treatment Coordination
import TreatmentRequests from '@/pages/treatments'
import Proposals from '@/pages/treatments/Proposals'
import PatientApprovals from '@/pages/treatments/PatientApprovals'
import Scheduling from '@/pages/treatments/Scheduling'

// Travel & Logistics
import TravelOverview from '@/pages/travel'
import Visa from '@/pages/travel/Visa'
import Flights from '@/pages/travel/Flights'
import Accommodation from '@/pages/travel/Accommodation'
import Transport from '@/pages/travel/Transport'
import ItineraryBuilder from '@/pages/travel/ItineraryBuilder'

// Billing
import BillingOverview from '@/pages/billing'
import Invoices from '@/pages/billing/Invoices'
import Payments from '@/pages/billing/Payments'
import Commission from '@/pages/billing/Commission'
import Reports from '@/pages/billing/Reports'

// Communication
import MessagesOverview from '@/pages/messages'
import PatientMessages from '@/pages/messages/PatientMessages'
import HospitalMessages from '@/pages/messages/HospitalMessages'
import Broadcast from '@/pages/messages/Broadcast'

// Analytics
import AnalyticsOverview from '@/pages/analytics'
import PatientAnalytics from '@/pages/analytics/PatientAnalytics'
import HospitalPerformance from '@/pages/analytics/HospitalPerformance'
import RevenueAnalytics from '@/pages/analytics/RevenueAnalytics'

// Settings
import SettingsOverview from '@/pages/settings'
import AgencyProfile from '@/pages/settings/AgencyProfile'
import Team from '@/pages/settings/Team'
import Partnerships from '@/pages/settings/Partnerships'
import Notifications from '@/pages/settings/Notifications'

// 404
import NotFound from '@/pages/NotFound'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        {/* Dashboard */}
        <Route path="/" element={<Dashboard />} />

        {/* Patient Management */}
        <Route path="/patients">
          <Route index element={<AllPatients />} />
          <Route path="add" element={<AddPatient />} />
          <Route path=":id" element={<PatientJourney />} />
          <Route path=":id/documents" element={<Documents />} />
          <Route path=":id/assign" element={<AssignCoordinator />} />
        </Route>

        {/* Hospital Network */}
        <Route path="/hospitals">
          <Route index element={<PartnerHospitals />} />
          <Route path=":id" element={<HospitalProfile />} />
          <Route path="inquiry" element={<SendInquiry />} />
          <Route path="compare" element={<CompareHospitals />} />
        </Route>

        {/* Treatment Coordination */}
        <Route path="/treatments">
          <Route index element={<TreatmentRequests />} />
          <Route path="proposals" element={<Proposals />} />
          <Route path="approvals" element={<PatientApprovals />} />
          <Route path="scheduling" element={<Scheduling />} />
        </Route>

        {/* Travel & Logistics */}
        <Route path="/travel">
          <Route index element={<TravelOverview />} />
          <Route path="visa" element={<Visa />} />
          <Route path="flights" element={<Flights />} />
          <Route path="accommodation" element={<Accommodation />} />
          <Route path="transport" element={<Transport />} />
          <Route path="itinerary" element={<ItineraryBuilder />} />
        </Route>

        {/* Billing */}
        <Route path="/billing">
          <Route index element={<BillingOverview />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="payments" element={<Payments />} />
          <Route path="commission" element={<Commission />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        {/* Communication */}
        <Route path="/messages">
          <Route index element={<MessagesOverview />} />
          <Route path="patients" element={<PatientMessages />} />
          <Route path="hospitals" element={<HospitalMessages />} />
          <Route path="broadcast" element={<Broadcast />} />
        </Route>

        {/* Analytics */}
        <Route path="/analytics">
          <Route index element={<AnalyticsOverview />} />
          <Route path="patients" element={<PatientAnalytics />} />
          <Route path="hospitals" element={<HospitalPerformance />} />
          <Route path="revenue" element={<RevenueAnalytics />} />
        </Route>

        {/* Settings */}
        <Route path="/settings">
          <Route index element={<SettingsOverview />} />
          <Route path="profile" element={<AgencyProfile />} />
          <Route path="team" element={<Team />} />
          <Route path="partnerships" element={<Partnerships />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        {/* 404 - Not Found */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
