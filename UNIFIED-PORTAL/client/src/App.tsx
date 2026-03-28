import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePortal } from '@/contexts/PortalContext';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import AppLayout from '@/components/layout/AppLayout';
import Login from '@/pages/Login';
import PortalSelector from '@/pages/portal-selector/PortalSelector';
import NotFound from '@/pages/NotFound';
const Register = lazy(() => import('@/pages/Register'));
import { Loader2 } from 'lucide-react';

// =====================================================================
// DOCTOR PORTAL PAGES — imported from DOCTOR-PORTAL/client/src/pages/
// =====================================================================
const DoctorDashboard = lazy(() => import('@doctor-pages/Dashboard'));
const PatientCases = lazy(() => import('@doctor-pages/PatientCases'));
const CaseDetails = lazy(() => import('@doctor-pages/CaseDetails'));
const TreatmentPlans = lazy(() => import('@doctor-pages/TreatmentPlans'));
const CreateTreatmentPlan = lazy(() => import('@doctor-pages/CreateTreatmentPlan'));
const PatientRecords = lazy(() => import('@doctor-pages/PatientRecords'));
const DoctorMessages = lazy(() => import('@doctor-pages/Messages'));
const DoctorSchedule = lazy(() => import('@doctor-pages/Schedule'));
const DoctorCredentials = lazy(() => import('@doctor-pages/Credentials'));
const DoctorNotifications = lazy(() => import('@doctor-pages/Notifications'));
const DoctorSettings = lazy(() => import('@doctor-pages/Settings'));

// =====================================================================
// HOSPITAL ADMIN PAGES — imported from HOSPITAL-ADMIN-PORTAL/client/src/pages/
// =====================================================================
const HospitalDashboard = lazy(() => import('@hospital-pages/Dashboard'));
// Patients - Unified Patient Management Page
const PatientManagement = lazy(() => import('@hospital-pages/patients/PatientManagement'));
// Doctors
const DoctorDirectory = lazy(() => import('@hospital-pages/doctors/DoctorDirectory'));
const AddDoctor = lazy(() => import('@hospital-pages/doctors/AddDoctor'));
const DoctorDetails = lazy(() => import('@hospital-pages/doctors/DoctorDetails'));
// Treatments
const TreatmentProposals = lazy(() => import('@hospital-pages/treatments/TreatmentProposals'));
const CreateProposal = lazy(() => import('@hospital-pages/treatments/CreateProposal'));
const ProposalDetails = lazy(() => import('@hospital-pages/treatments/ProposalDetails'));
const ApprovalPipeline = lazy(() => import('@hospital-pages/treatments/ApprovalPipeline'));
const CostConfiguration = lazy(() => import('@hospital-pages/treatments/CostConfiguration'));
// Records
const RecordRequests = lazy(() => import('@hospital-pages/records/RecordRequests'));
const UploadRecords = lazy(() => import('@hospital-pages/records/UploadRecords'));
const FHIRIntegration = lazy(() => import('@hospital-pages/records/FHIRIntegration'));
const AuditTrail = lazy(() => import('@hospital-pages/records/AuditTrail'));
// Billing
const Invoices = lazy(() => import('@hospital-pages/billing/Invoices'));
const CreateInvoice = lazy(() => import('@hospital-pages/billing/CreateInvoice'));
const InvoiceDetails = lazy(() => import('@hospital-pages/billing/InvoiceDetails'));
const PaymentTracking = lazy(() => import('@hospital-pages/billing/PaymentTracking'));
const InsuranceClaims = lazy(() => import('@hospital-pages/billing/InsuranceClaims'));
const RevenueReports = lazy(() => import('@hospital-pages/billing/RevenueReports'));
// Compliance
const HospitalCredentials = lazy(() => import('@hospital-pages/compliance/HospitalCredentials'));
const ComplianceCredentials = lazy(() => import('@hospital-pages/compliance/ComplianceCredentials'));
const VerificationStatus = lazy(() => import('@hospital-pages/compliance/VerificationStatus'));
const ComplianceChecklist = lazy(() => import('@hospital-pages/compliance/ComplianceChecklist'));
const AuditReports = lazy(() => import('@hospital-pages/compliance/AuditReports'));
// Analytics
const PatientAnalytics = lazy(() => import('@hospital-pages/analytics/PatientAnalytics'));
const ConversionFunnel = lazy(() => import('@hospital-pages/analytics/ConversionFunnel'));
const RevenueAnalytics = lazy(() => import('@hospital-pages/analytics/RevenueAnalytics'));
const SatisfactionScores = lazy(() => import('@hospital-pages/analytics/SatisfactionScores'));
// Settings
const HospitalSettings = lazy(() => import('@hospital-pages/settings/Settings'));
const HelpCenter = lazy(() => import('@hospital-pages/settings/HelpCenter'));
const TermsPrivacy = lazy(() => import('@hospital-pages/settings/TermsPrivacy'));

// =====================================================================
// HOSPITAL MANAGEMENT PAGES — imported from HOSPITAL-MANAGEMENT-PORTAL/client/src/pages/
// =====================================================================
const MgmtDashboard = lazy(() => import('@mgmt-pages/Dashboard'));
const MgmtPatients = lazy(() => import('@mgmt-pages/PatientsPage'));
const MgmtAppointments = lazy(() => import('@mgmt-pages/AppointmentsPage'));
const MgmtOPD = lazy(() => import('@mgmt-pages/OPDPage'));
const MgmtIPD = lazy(() => import('@mgmt-pages/IPDPage'));
const MgmtEmergency = lazy(() => import('@mgmt-pages/EmergencyPage'));
const MgmtOT = lazy(() => import('@mgmt-pages/OperationTheatrePage'));
const MgmtLab = lazy(() => import('@mgmt-pages/LaboratoryPage'));
const MgmtRadiology = lazy(() => import('@mgmt-pages/RadiologyPage'));
const MgmtPharmacy = lazy(() => import('@mgmt-pages/PharmacyPage'));
const MgmtBilling = lazy(() => import('@mgmt-pages/BillingPage'));
const MgmtInventory = lazy(() => import('@mgmt-pages/InventoryPage'));
const MgmtReports = lazy(() => import('@mgmt-pages/ReportsPage'));
const MgmtSettings = lazy(() => import('@mgmt-pages/SettingsPage'));

// =====================================================================
// PATIENT PORTAL PAGES — imported from PATIENT-PORTAL/client/src/pages/
// =====================================================================
const PatientDashboard = lazy(() => import('@patient-pages/Dashboard'));
const HealthWallet = lazy(() => import('@patient-pages/HealthWallet'));
const UploadRecordsPatient = lazy(() => import('@patient-pages/UploadRecords'));
const RecordDetailsPatient = lazy(() => import('@patient-pages/RecordDetails'));
const ShareRecords = lazy(() => import('@patient-pages/ShareRecords'));
const ConsentLog = lazy(() => import('@patient-pages/ConsentLog'));
const FindCare = lazy(() => import('@patient-pages/FindCare'));
const ProviderProfile = lazy(() => import('@patient-pages/ProviderProfile'));
const CompareProviders = lazy(() => import('@patient-pages/CompareProviders'));
const RequestTreatment = lazy(() => import('@patient-pages/RequestTreatment'));
const MyTreatments = lazy(() => import('@patient-pages/MyTreatments'));
const TreatmentDetailsPatient = lazy(() => import('@patient-pages/TreatmentDetails'));
const PatientMessages = lazy(() => import('@patient-pages/Messages'));
const PatientChatView = lazy(() => import('@patient-pages/ChatView'));
const VideoConsult = lazy(() => import('@patient-pages/VideoConsult'));
const PatientBilling = lazy(() => import('@patient-pages/Billing'));
const PatientInsuranceClaims = lazy(() => import('@patient-pages/InsuranceClaims'));
const FollowUpCare = lazy(() => import('@patient-pages/FollowUpCare'));
const MedicationReminders = lazy(() => import('@patient-pages/MedicationReminders'));
const PatientProfile = lazy(() => import('@patient-pages/Profile'));
const MedicalProfile = lazy(() => import('@patient-pages/MedicalProfile'));
const ShareProfile = lazy(() => import('@patient-pages/ShareProfile'));
const PatientNotifications = lazy(() => import('@patient-pages/Notifications'));
const PatientSettings = lazy(() => import('@patient-pages/Settings'));
const PatientSecurity = lazy(() => import('@patient-pages/Security'));
const PatientHelpCenter = lazy(() => import('@patient-pages/HelpCenter'));
const PatientTerms = lazy(() => import('@patient-pages/TermsPrivacy'));

// =====================================================================
// LOADING FALLBACK
// =====================================================================
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

// =====================================================================
// DEFAULT REDIRECT
// =====================================================================
function DefaultRedirect() {
  const { availablePortals } = useAuth();
  const { activePortal } = usePortal();
  if (activePortal === 'doctor') return <Navigate to="/doctor" replace />;
  if (activePortal === 'hospital-admin') return <Navigate to="/hospital" replace />;
  if (activePortal === 'hospital-mgmt') return <Navigate to="/management" replace />;
  if (activePortal === 'patient') return <Navigate to="/patient" replace />;
  if (availablePortals.length > 0) return <Navigate to="/select-portal" replace />;
  return <Navigate to="/login" replace />;
}

// =====================================================================
// SMART PORTAL PATH REDIRECT
// When portal pages use paths like /cases, /doctors/add without portal prefix,
// this component detects the active portal and redirects to the correct path.
// =====================================================================
function PortalPathRedirect() {
  const location = useLocation();
  const { activePortal } = usePortal();
  const path = location.pathname;

  // Map active portal to URL prefix
  const prefixMap: Record<string, string> = {
    doctor: '/doctor',
    'hospital-admin': '/hospital',
    'hospital-mgmt': '/management',
    patient: '/patient',
  };

  // If we have an active portal and the path doesn't already start with a portal prefix
  if (activePortal && prefixMap[activePortal]) {
    const prefix = prefixMap[activePortal];
    const isAlreadyPrefixed = path.startsWith('/doctor') || path.startsWith('/hospital') || path.startsWith('/management') || path.startsWith('/patient');

    if (!isAlreadyPrefixed && path !== '/' && path !== '/login' && path !== '/register' && path !== '/select-portal') {
      const newPath = `${prefix}${path}`;
      return <Navigate to={newPath + location.search} replace />;
    }
  }

  return <NotFound />;
}

// =====================================================================
// APP
// =====================================================================
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<LazyPage><Register /></LazyPage>} />
        <Route path="/select-portal" element={<ProtectedRoute><PortalSelector /></ProtectedRoute>} />

        {/* =================== DOCTOR PORTAL =================== */}
        <Route path="/doctor" element={<ProtectedRoute requiredAccess="doctor"><AppLayout /></ProtectedRoute>}>
          <Route index element={<LazyPage><DoctorDashboard /></LazyPage>} />
          <Route path="cases" element={<LazyPage><PatientCases /></LazyPage>} />
          <Route path="cases/:id" element={<LazyPage><CaseDetails /></LazyPage>} />
          <Route path="treatments" element={<LazyPage><TreatmentPlans /></LazyPage>} />
          <Route path="treatments/create" element={<LazyPage><CreateTreatmentPlan /></LazyPage>} />
          <Route path="records" element={<LazyPage><PatientRecords /></LazyPage>} />
          <Route path="messages" element={<LazyPage><DoctorMessages /></LazyPage>} />
          <Route path="schedule" element={<LazyPage><DoctorSchedule /></LazyPage>} />
          <Route path="credentials" element={<LazyPage><DoctorCredentials /></LazyPage>} />
          <Route path="notifications" element={<LazyPage><DoctorNotifications /></LazyPage>} />
          <Route path="settings" element={<LazyPage><DoctorSettings /></LazyPage>} />
        </Route>

        {/* =============== HOSPITAL ADMIN PORTAL =============== */}
        <Route path="/hospital" element={<ProtectedRoute requiredAccess="hospital-admin"><AppLayout /></ProtectedRoute>}>
          <Route index element={<LazyPage><HospitalDashboard /></LazyPage>} />
          {/* Patients - All patient routes now go to unified Patient Management page */}
          <Route path="patients" element={<LazyPage><PatientManagement /></LazyPage>} />
          <Route path="patients/inquiries" element={<LazyPage><PatientManagement /></LazyPage>} />
          <Route path="patients/admissions" element={<LazyPage><PatientManagement /></LazyPage>} />
          {/* Catch-all routes for Super Admin underscore variations */}
          <Route path="patient_management" element={<LazyPage><PatientManagement /></LazyPage>} />
          <Route path="patients_management" element={<LazyPage><PatientManagement /></LazyPage>} />
          {/* Doctors */}
          <Route path="doctors" element={<LazyPage><DoctorDirectory /></LazyPage>} />
          <Route path="doctors/add" element={<LazyPage><AddDoctor /></LazyPage>} />
          <Route path="doctors/:id" element={<LazyPage><DoctorDetails /></LazyPage>} />
          {/* Catch-all routes for doctor management variations */}
          <Route path="doctor_management" element={<LazyPage><DoctorDirectory /></LazyPage>} />
          <Route path="doctor" element={<LazyPage><DoctorDirectory /></LazyPage>} />
          {/* Treatments */}
          <Route path="treatments" element={<LazyPage><TreatmentProposals /></LazyPage>} />
          <Route path="treatments/create" element={<LazyPage><CreateProposal /></LazyPage>} />
          <Route path="treatments/:id" element={<LazyPage><ProposalDetails /></LazyPage>} />
          <Route path="treatments/pipeline" element={<LazyPage><ApprovalPipeline /></LazyPage>} />
          <Route path="treatments/costs" element={<LazyPage><CostConfiguration /></LazyPage>} />
          {/* Catch-all routes for treatment management variations */}
          <Route path="treatment_management" element={<LazyPage><TreatmentProposals /></LazyPage>} />
          <Route path="treatment" element={<LazyPage><TreatmentProposals /></LazyPage>} />
          {/* Records */}
          <Route path="records" element={<LazyPage><RecordRequests /></LazyPage>} />
          <Route path="records/upload" element={<LazyPage><UploadRecords /></LazyPage>} />
          <Route path="records/fhir" element={<LazyPage><FHIRIntegration /></LazyPage>} />
          <Route path="records/audit" element={<LazyPage><AuditTrail /></LazyPage>} />
          {/* Catch-all routes for medical records variations */}
          <Route path="medical_records" element={<LazyPage><RecordRequests /></LazyPage>} />
          {/* Billing */}
          <Route path="billing" element={<LazyPage><Invoices /></LazyPage>} />
          <Route path="billing/create" element={<LazyPage><CreateInvoice /></LazyPage>} />
          <Route path="billing/:id" element={<LazyPage><InvoiceDetails /></LazyPage>} />
          <Route path="billing/payments" element={<LazyPage><PaymentTracking /></LazyPage>} />
          <Route path="billing/insurance" element={<LazyPage><InsuranceClaims /></LazyPage>} />
          <Route path="billing/reports" element={<LazyPage><RevenueReports /></LazyPage>} />
          {/* Compliance */}
          <Route path="compliance" element={<LazyPage><HospitalCredentials /></LazyPage>} />
          <Route path="compliance_and_credentials" element={<LazyPage><ComplianceCredentials /></LazyPage>} />
          <Route path="compliance/verification" element={<LazyPage><VerificationStatus /></LazyPage>} />
          <Route path="compliance/checklist" element={<LazyPage><ComplianceChecklist /></LazyPage>} />
          <Route path="compliance/audit" element={<LazyPage><AuditReports /></LazyPage>} />
          {/* Analytics */}
          <Route path="analytics" element={<LazyPage><PatientAnalytics /></LazyPage>} />
          <Route path="analytics/funnel" element={<LazyPage><ConversionFunnel /></LazyPage>} />
          <Route path="analytics/revenue" element={<LazyPage><RevenueAnalytics /></LazyPage>} />
          <Route path="analytics/satisfaction" element={<LazyPage><SatisfactionScores /></LazyPage>} />
          {/* Settings */}
          <Route path="settings" element={<LazyPage><HospitalSettings /></LazyPage>} />
          <Route path="settings/help" element={<LazyPage><HelpCenter /></LazyPage>} />
          <Route path="settings/terms" element={<LazyPage><TermsPrivacy /></LazyPage>} />
        </Route>

        {/* ============ HOSPITAL MANAGEMENT PORTAL ============ */}
        <Route path="/management" element={<ProtectedRoute requiredAccess="hospital-mgmt"><AppLayout /></ProtectedRoute>}>
          <Route index element={<LazyPage><MgmtDashboard /></LazyPage>} />
          <Route path="patients" element={<LazyPage><MgmtPatients /></LazyPage>} />
          <Route path="appointments" element={<LazyPage><MgmtAppointments /></LazyPage>} />
          <Route path="opd" element={<LazyPage><MgmtOPD /></LazyPage>} />
          <Route path="ipd" element={<LazyPage><MgmtIPD /></LazyPage>} />
          <Route path="emergency" element={<LazyPage><MgmtEmergency /></LazyPage>} />
          <Route path="ot" element={<LazyPage><MgmtOT /></LazyPage>} />
          <Route path="lab" element={<LazyPage><MgmtLab /></LazyPage>} />
          <Route path="radiology" element={<LazyPage><MgmtRadiology /></LazyPage>} />
          <Route path="pharmacy" element={<LazyPage><MgmtPharmacy /></LazyPage>} />
          <Route path="billing" element={<LazyPage><MgmtBilling /></LazyPage>} />
          <Route path="inventory" element={<LazyPage><MgmtInventory /></LazyPage>} />
          <Route path="reports" element={<LazyPage><MgmtReports /></LazyPage>} />
          <Route path="settings" element={<LazyPage><MgmtSettings /></LazyPage>} />
        </Route>

        {/* ================== PATIENT PORTAL ================== */}
        <Route path="/patient" element={<ProtectedRoute requiredAccess="patient"><AppLayout /></ProtectedRoute>}>
          <Route index element={<LazyPage><PatientDashboard /></LazyPage>} />
          {/* Health Wallet */}
          <Route path="health-wallet" element={<LazyPage><HealthWallet /></LazyPage>} />
          <Route path="health-wallet/upload" element={<LazyPage><UploadRecordsPatient /></LazyPage>} />
          <Route path="health-wallet/record/:id" element={<LazyPage><RecordDetailsPatient /></LazyPage>} />
          <Route path="health-wallet/share" element={<LazyPage><ShareRecords /></LazyPage>} />
          <Route path="health-wallet/consent-log" element={<LazyPage><ConsentLog /></LazyPage>} />
          {/* Find Care */}
          <Route path="find-care" element={<LazyPage><FindCare /></LazyPage>} />
          <Route path="find-care/provider/:id" element={<LazyPage><ProviderProfile /></LazyPage>} />
          <Route path="find-care/compare" element={<LazyPage><CompareProviders /></LazyPage>} />
          <Route path="find-care/request-treatment" element={<LazyPage><RequestTreatment /></LazyPage>} />
          {/* Treatments */}
          <Route path="treatments" element={<LazyPage><MyTreatments /></LazyPage>} />
          <Route path="treatments/:id" element={<LazyPage><TreatmentDetailsPatient /></LazyPage>} />
          {/* Messages */}
          <Route path="messages" element={<LazyPage><PatientMessages /></LazyPage>} />
          <Route path="messages/:id" element={<LazyPage><PatientChatView /></LazyPage>} />
          <Route path="messages/:id/video" element={<LazyPage><VideoConsult /></LazyPage>} />
          {/* Billing */}
          <Route path="billing" element={<LazyPage><PatientBilling /></LazyPage>} />
          <Route path="billing/insurance" element={<LazyPage><PatientInsuranceClaims /></LazyPage>} />
          {/* Follow-up */}
          <Route path="follow-up" element={<LazyPage><FollowUpCare /></LazyPage>} />
          <Route path="follow-up/medications" element={<LazyPage><MedicationReminders /></LazyPage>} />
          {/* Profile & Settings */}
          <Route path="profile" element={<LazyPage><PatientProfile /></LazyPage>} />
          <Route path="profile/medical" element={<LazyPage><MedicalProfile /></LazyPage>} />
          <Route path="profile/share/:id" element={<LazyPage><ShareProfile /></LazyPage>} />
          <Route path="notifications" element={<LazyPage><PatientNotifications /></LazyPage>} />
          <Route path="settings" element={<LazyPage><PatientSettings /></LazyPage>} />
          <Route path="settings/security" element={<LazyPage><PatientSecurity /></LazyPage>} />
          <Route path="help" element={<LazyPage><PatientHelpCenter /></LazyPage>} />
          <Route path="terms" element={<LazyPage><PatientTerms /></LazyPage>} />
        </Route>

        {/* Default + 404 with smart portal redirect */}
        <Route path="/" element={<ProtectedRoute><DefaultRedirect /></ProtectedRoute>} />
        <Route path="*" element={<PortalPathRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
