import { Routes, Route } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

// Auth
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import ForgotPassword from '@/pages/ForgotPassword'

// Dashboard
import Dashboard from '@/pages/Dashboard'

// Patients
import AllPatients from '@/pages/patients/AllPatients'
import NewInquiries from '@/pages/patients/NewInquiries'
import ActiveAdmissions from '@/pages/patients/ActiveAdmissions'
import PatientDetails from '@/pages/patients/PatientDetails'
import PatientJourney from '@/pages/patients/PatientJourney'

// Doctors
import DoctorDirectory from '@/pages/doctors/DoctorDirectory'
import AddDoctor from '@/pages/doctors/AddDoctor'
import DoctorDetails from '@/pages/doctors/DoctorDetails'
import CredentialVerification from '@/pages/doctors/CredentialVerification'

// Treatments
import TreatmentProposals from '@/pages/treatments/TreatmentProposals'
import CreateProposal from '@/pages/treatments/CreateProposal'
import ProposalDetails from '@/pages/treatments/ProposalDetails'
import ApprovalPipeline from '@/pages/treatments/ApprovalPipeline'
import CostConfiguration from '@/pages/treatments/CostConfiguration'

// Medical Records
import RecordRequests from '@/pages/records/RecordRequests'
import UploadRecords from '@/pages/records/UploadRecords'
import FHIRIntegration from '@/pages/records/FHIRIntegration'
import AuditTrail from '@/pages/records/AuditTrail'

// Billing
import Invoices from '@/pages/billing/Invoices'
import CreateInvoice from '@/pages/billing/CreateInvoice'
import InvoiceDetails from '@/pages/billing/InvoiceDetails'
import PaymentTracking from '@/pages/billing/PaymentTracking'
import InsuranceClaims from '@/pages/billing/InsuranceClaims'
import RevenueReports from '@/pages/billing/RevenueReports'

// Compliance
import HospitalCredentials from '@/pages/compliance/HospitalCredentials'
import VerificationStatus from '@/pages/compliance/VerificationStatus'
import ComplianceChecklist from '@/pages/compliance/ComplianceChecklist'
import AuditReports from '@/pages/compliance/AuditReports'
import ComplianceCredentials from '@/pages/compliance/ComplianceCredentials'

// Analytics
import PatientAnalytics from '@/pages/analytics/PatientAnalytics'
import ConversionFunnel from '@/pages/analytics/ConversionFunnel'
import RevenueAnalytics from '@/pages/analytics/RevenueAnalytics'
import SatisfactionScores from '@/pages/analytics/SatisfactionScores'

// Settings
import Settings from '@/pages/settings/Settings'
import HelpCenter from '@/pages/settings/HelpCenter'
import TermsPrivacy from '@/pages/settings/TermsPrivacy'

// Error
import NotFound from '@/pages/NotFound'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Patients */}
        <Route path="patients" element={<AllPatients />} />
        <Route path="patients/all_patients" element={<AllPatients />} />
        <Route path="patients/inquiries" element={<NewInquiries />} />
        <Route path="patients/new_inquiries" element={<NewInquiries />} />
        <Route path="patients/new_inqueries" element={<NewInquiries />} />
        <Route path="patients/admissions" element={<ActiveAdmissions />} />
        <Route path="patients/active_admission" element={<ActiveAdmissions />} />
        <Route path="patients/:id" element={<PatientDetails />} />
        <Route path="patients/:id/journey" element={<PatientJourney />} />

        {/* Doctors */}
        <Route path="doctors" element={<DoctorDirectory />} />
        <Route path="doctors/add" element={<AddDoctor />} />
        <Route path="doctors/add_doctors" element={<AddDoctor />} />
        <Route path="doctors/directory" element={<DoctorDirectory />} />
        <Route path="doctors/credentials" element={<CredentialVerification />} />
        <Route path="doctors/:id" element={<DoctorDetails />} />
        {/* Doctors - alternate paths from Super Admin */}
        <Route path="doctor/directory" element={<DoctorDirectory />} />
        <Route path="doctor/add_doctors" element={<AddDoctor />} />
        <Route path="doctor/credentials" element={<CredentialVerification />} />

        {/* Treatments */}
        <Route path="treatments" element={<TreatmentProposals />} />
        <Route path="treatments/create" element={<CreateProposal />} />
        <Route path="treatments/:id" element={<ProposalDetails />} />
        <Route path="treatments/pipeline" element={<ApprovalPipeline />} />
        <Route path="treatments/costs" element={<CostConfiguration />} />

        {/* Medical Records */}
        <Route path="records" element={<RecordRequests />} />
        <Route path="records/upload" element={<UploadRecords />} />
        <Route path="records/fhir" element={<FHIRIntegration />} />
        <Route path="records/audit" element={<AuditTrail />} />

        {/* Billing */}
        <Route path="billing" element={<Invoices />} />
        <Route path="billing/create" element={<CreateInvoice />} />
        <Route path="billing/:id" element={<InvoiceDetails />} />
        <Route path="billing/payments" element={<PaymentTracking />} />
        <Route path="billing/insurance" element={<InsuranceClaims />} />
        <Route path="billing/reports" element={<RevenueReports />} />

        {/* Compliance */}
        <Route path="compliance" element={<HospitalCredentials />} />
        <Route path="compliance_and_credentials" element={<ComplianceCredentials />} />
        <Route path="compliance/verification" element={<VerificationStatus />} />
        <Route path="compliance/checklist" element={<ComplianceChecklist />} />
        <Route path="compliance/audit" element={<AuditReports />} />

        {/* Analytics */}
        <Route path="analytics" element={<PatientAnalytics />} />
        <Route path="analytics/funnel" element={<ConversionFunnel />} />
        <Route path="analytics/revenue" element={<RevenueAnalytics />} />
        <Route path="analytics/satisfaction" element={<SatisfactionScores />} />

        {/* Settings */}
        <Route path="settings" element={<Settings />} />
        <Route path="settings/help" element={<HelpCenter />} />
        <Route path="settings/terms" element={<TermsPrivacy />} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
