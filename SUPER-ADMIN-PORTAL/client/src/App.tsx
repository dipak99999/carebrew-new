import { Routes, Route } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'

// Pages
import Dashboard from '@/pages/Dashboard'
import AllUsers from '@/pages/users/AllUsers'
import UserDetails from '@/pages/users/UserDetails'
import VerificationQueue from '@/pages/users/VerificationQueue'
import UserActivity from '@/pages/users/UserActivity'
import OnboardingPipeline from '@/pages/hospitals/OnboardingPipeline'
import CredentialReview from '@/pages/hospitals/CredentialReview'
import TransactionLog from '@/pages/blockchain/TransactionLog'
import SmartContracts from '@/pages/blockchain/SmartContracts'
import AnchoringStatus from '@/pages/blockchain/AnchoringStatus'
import NodeHealth from '@/pages/blockchain/NodeHealth'
import PlatformRevenue from '@/pages/billing/PlatformRevenue'
import HospitalBilling from '@/pages/billing/HospitalBilling'
import AgencyBilling from '@/pages/billing/AgencyBilling'
import PaymentGateway from '@/pages/billing/PaymentGateway'
import UserAnalytics from '@/pages/analytics/UserAnalytics'
import TransactionAnalytics from '@/pages/analytics/TransactionAnalytics'
import GeographicAnalytics from '@/pages/analytics/GeographicAnalytics'
import RevenueAnalytics from '@/pages/analytics/RevenueAnalytics'
import FeatureFlags from '@/pages/system/FeatureFlags'
import PricingConfiguration from '@/pages/system/PricingConfiguration'
import IntegrationManagement from '@/pages/system/IntegrationManagement'
import EmailTemplates from '@/pages/system/EmailTemplates'
import AuditLogs from '@/pages/compliance/AuditLogs'
import SecurityAlerts from '@/pages/compliance/SecurityAlerts'
import ComplianceReports from '@/pages/compliance/ComplianceReports'
import DataExportRequests from '@/pages/compliance/DataExportRequests'
import AdminUsers from '@/pages/settings/AdminUsers'
import RolesPermissions from '@/pages/settings/RolesPermissions'
import SystemSettings from '@/pages/settings/SystemSettings'
import NotFound from '@/pages/NotFound'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Dashboard */}
        <Route path="/" element={<Dashboard />} />

        {/* User Management */}
        <Route path="/users" element={<AllUsers />} />
        <Route path="/users/:id" element={<UserDetails />} />
        <Route path="/users/verification" element={<VerificationQueue />} />
        <Route path="/users/activity" element={<UserActivity />} />

        {/* Hospital Onboarding */}
        <Route path="/hospitals/onboarding" element={<OnboardingPipeline />} />
        <Route path="/hospitals/credentials" element={<CredentialReview />} />

        {/* Blockchain Management */}
        <Route path="/blockchain/transactions" element={<TransactionLog />} />
        <Route path="/blockchain/contracts" element={<SmartContracts />} />
        <Route path="/blockchain/anchoring" element={<AnchoringStatus />} />
        <Route path="/blockchain/nodes" element={<NodeHealth />} />

        {/* Billing & Revenue */}
        <Route path="/billing/revenue" element={<PlatformRevenue />} />
        <Route path="/billing/hospitals" element={<HospitalBilling />} />
        <Route path="/billing/agencies" element={<AgencyBilling />} />
        <Route path="/billing/gateway" element={<PaymentGateway />} />

        {/* Analytics */}
        <Route path="/analytics/users" element={<UserAnalytics />} />
        <Route path="/analytics/transactions" element={<TransactionAnalytics />} />
        <Route path="/analytics/geographic" element={<GeographicAnalytics />} />
        <Route path="/analytics/revenue" element={<RevenueAnalytics />} />

        {/* System Configuration */}
        <Route path="/system/features" element={<FeatureFlags />} />
        <Route path="/system/pricing" element={<PricingConfiguration />} />
        <Route path="/system/integrations" element={<IntegrationManagement />} />
        <Route path="/system/templates" element={<EmailTemplates />} />

        {/* Compliance & Security */}
        <Route path="/compliance/audit" element={<AuditLogs />} />
        <Route path="/compliance/security" element={<SecurityAlerts />} />
        <Route path="/compliance/reports" element={<ComplianceReports />} />
        <Route path="/compliance/exports" element={<DataExportRequests />} />

        {/* Settings */}
        <Route path="/settings/admins" element={<AdminUsers />} />
        <Route path="/settings/roles" element={<RolesPermissions />} />
        <Route path="/settings/system" element={<SystemSettings />} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
