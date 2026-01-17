import { KPICards } from '@/components/dashboard/KPICards'
import { AlertsPanel } from '@/components/dashboard/AlertsPanel'
import { RecentClaims } from '@/components/dashboard/RecentClaims'
import { ClaimsChart } from '@/components/dashboard/ClaimsChart'
import { QuickActions } from '@/components/dashboard/QuickActions'

// Mock data - In real app, this would come from API
const mockKPIData = {
  pendingClaims: 156,
  approvedThisMonth: 892,
  rejectedThisMonth: 124,
  fraudAlerts: 12,
  avgProcessingTime: '2.4 days',
  approvalRate: 87,
  disputeRate: 4.2,
  totalClaimValue: 4250000,
}

const mockAlerts = [
  {
    id: '1',
    type: 'fraud' as const,
    claimId: 'CLM-2024-0892',
    title: 'Suspicious billing pattern detected',
    description: 'Multiple claims from same provider within 24h with similar amounts',
    amount: 45000,
    timestamp: '5m ago',
    priority: 'high' as const,
  },
  {
    id: '2',
    type: 'high-value' as const,
    claimId: 'CLM-2024-0891',
    title: 'High-value claim requires review',
    description: 'Cardiac surgery claim exceeds $50,000 threshold',
    amount: 78500,
    timestamp: '15m ago',
    priority: 'high' as const,
  },
  {
    id: '3',
    type: 'duplicate' as const,
    claimId: 'CLM-2024-0890',
    title: 'Potential duplicate submission',
    description: 'Similar claim found: CLM-2024-0845 from same patient',
    amount: 12300,
    timestamp: '32m ago',
    priority: 'medium' as const,
  },
  {
    id: '4',
    type: 'urgent' as const,
    claimId: 'CLM-2024-0889',
    title: 'SLA breach warning',
    description: 'Claim approaching 48h processing deadline',
    amount: 8750,
    timestamp: '1h ago',
    priority: 'medium' as const,
  },
  {
    id: '5',
    type: 'fraud' as const,
    claimId: 'CLM-2024-0888',
    title: 'Unverified provider',
    description: 'Provider credentials could not be verified on blockchain',
    amount: 23400,
    timestamp: '2h ago',
    priority: 'high' as const,
  },
]

const mockRecentClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0893',
    patientName: 'Ahmed Khalil',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cardiac Bypass Surgery',
    amount: 45000,
    status: 'pending' as const,
    submittedAt: new Date().toISOString(),
    blockchainHash: '0x8a7b3c4d5e6f7890abcd1234efgh5678ijkl9012',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0892',
    patientName: 'Maria Garcia',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Knee Replacement',
    amount: 28000,
    status: 'under-review' as const,
    submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x1a2b3c4d5e6f7890abcd1234efgh5678ijkl9012',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0891',
    patientName: 'John Smith',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Dental Implants',
    amount: 8500,
    status: 'approved' as const,
    submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x2b3c4d5e6f7890abcd1234efgh5678ijkl9012mn',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0890',
    patientName: 'Sarah Johnson',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Spine Surgery',
    amount: 65000,
    status: 'disputed' as const,
    submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    claimId: 'CLM-2024-0889',
    patientName: 'Michael Brown',
    hospitalName: 'Gleneagles Hospital, Malaysia',
    procedure: 'Hip Replacement',
    amount: 32000,
    status: 'rejected' as const,
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Claims Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage insurance claims across your network
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Last updated:</span>
          <span className="font-medium text-foreground">
            {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <KPICards data={mockKPIData} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Chart & Recent Claims */}
        <div className="lg:col-span-2 space-y-6">
          <ClaimsChart />
          <RecentClaims claims={mockRecentClaims} />
        </div>

        {/* Right Column - Alerts */}
        <div>
          <AlertsPanel alerts={mockAlerts} />
        </div>
      </div>
    </div>
  )
}
