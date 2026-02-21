import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

// Auth Pages
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import ForgotPassword from '@/pages/ForgotPassword'

// Public Pages
import ShareProfile from '@/pages/ShareProfile'

// Pages
import Dashboard from '@/pages/Dashboard'
import HealthWallet from '@/pages/HealthWallet'
import UploadRecords from '@/pages/UploadRecords'
import RecordDetails from '@/pages/RecordDetails'
import ShareRecords from '@/pages/ShareRecords'
import ConsentLog from '@/pages/ConsentLog'
import FindCare from '@/pages/FindCare'
import ProviderProfile from '@/pages/ProviderProfile'
import CompareProviders from '@/pages/CompareProviders'
import RequestTreatment from '@/pages/RequestTreatment'
import MyTreatments from '@/pages/MyTreatments'
import TreatmentDetails from '@/pages/TreatmentDetails'
import Messages from '@/pages/Messages'
import ChatView from '@/pages/ChatView'
import VideoConsult from '@/pages/VideoConsult'
import Billing from '@/pages/Billing'
import InsuranceClaims from '@/pages/InsuranceClaims'
import FollowUpCare from '@/pages/FollowUpCare'
import MedicationReminders from '@/pages/MedicationReminders'
import Profile from '@/pages/Profile'
import MedicalProfile from '@/pages/MedicalProfile'
import Settings from '@/pages/Settings'
import Security from '@/pages/Security'
import HelpCenter from '@/pages/HelpCenter'
import TermsPrivacy from '@/pages/TermsPrivacy'
import Notifications from '@/pages/Notifications'
import NotFound from '@/pages/NotFound'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/profile/share/:id" element={<ShareProfile />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Home */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/home" element={<Dashboard />} />
          <Route path="/notifications" element={<Notifications />} />

          {/* Health Wallet */}
          <Route path="/health_wallet" element={<Navigate to="/health-wallet" replace />} />
          <Route path="/health-wallet" element={<HealthWallet />} />
          <Route path="/health-wallet/upload" element={<UploadRecords />} />
          <Route path="/health-wallet/record/:id" element={<RecordDetails />} />
          <Route path="/health-wallet/share" element={<ShareRecords />} />
          <Route path="/health-wallet/consent-log" element={<ConsentLog />} />

          {/* Find Care */}
          <Route path="/find_care" element={<Navigate to="/find-care" replace />} />
          <Route path="/find-care" element={<FindCare />} />
          <Route path="/find-care/provider/:id" element={<ProviderProfile />} />
          <Route path="/find-care/compare" element={<CompareProviders />} />
          <Route path="/find-care/request-treatment" element={<RequestTreatment />} />

          {/* My Treatments */}
          <Route path="/my_treatment" element={<Navigate to="/treatments" replace />} />
          <Route path="/treatments" element={<MyTreatments />} />
          <Route path="/treatments/:id" element={<TreatmentDetails />} />

          {/* Messages */}
          <Route path="/message" element={<Navigate to="/messages" replace />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/messages/:id" element={<ChatView />} />
          <Route path="/messages/:id/video" element={<VideoConsult />} />

          {/* Billing & Insurance */}
          <Route path="/billing" element={<Billing />} />
          <Route path="/billing/insurance" element={<InsuranceClaims />} />

          {/* Follow-Up Care */}
          <Route path="/follow_up_care" element={<Navigate to="/follow-up" replace />} />
          <Route path="/follow-up" element={<FollowUpCare />} />
          <Route path="/follow-up/medications" element={<MedicationReminders />} />

          {/* Profile & Settings */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/medical" element={<MedicalProfile />} />
          <Route path="/setting" element={<Navigate to="/settings" replace />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/security" element={<Security />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/terms" element={<TermsPrivacy />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
