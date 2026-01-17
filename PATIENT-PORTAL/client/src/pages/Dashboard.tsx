import { WelcomeHeader } from '@/components/dashboard/WelcomeHeader'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { ActiveTreatments } from '@/components/dashboard/ActiveTreatments'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { HealthScore } from '@/components/dashboard/HealthScore'
import { UpcomingAppointments } from '@/components/dashboard/UpcomingAppointments'

// Mock data - In real app, this would come from API
const mockUser = {
  name: 'Ahmed Khalil',
  avatar: null,
}

const mockStats = {
  nextAppointment: 'Dr. Patel',
  totalRecords: 12,
  unreadMessages: 3,
  healthScore: 78,
}

const mockTreatments = [
  {
    id: '1',
    procedure: 'Cardiac Bypass Surgery',
    hospital: 'Apollo Hospital, Chennai',
    doctor: 'Dr. Rajesh Patel',
    status: 'pending' as const,
    proposedDate: '15 Feb 2024',
    totalCost: 12500,
    blockchainHash: '0x8a7b...9c0d',
  },
  {
    id: '2',
    procedure: 'Dental Implants (2 units)',
    hospital: 'Dental Excellence, Bangkok',
    doctor: 'Dr. Somchai',
    status: 'negotiating' as const,
    proposedDate: '20 Feb 2024',
    totalCost: 3200,
  },
]

const mockActivities = [
  {
    id: '1',
    type: 'document_shared' as const,
    title: 'Dr. Smith shared consultation notes',
    description: 'Post-consultation summary and recommendations',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    type: 'document_uploaded' as const,
    title: 'Lab report uploaded',
    description: 'Complete Blood Count (CBC) from Apollo Diagnostics',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    type: 'claim_approved' as const,
    title: 'Insurance claim approved',
    description: 'Claim #INS-2024-001 approved for $8,750',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    type: 'message_received' as const,
    title: 'New message from Apollo Hospital',
    description: 'Your visa letter has been prepared',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

const mockHealthScore = {
  score: 78,
  breakdown: {
    vitals: 85,
    labs: 72,
    imaging: 80,
    lifestyle: 75,
  },
  recommendation: 'Schedule your annual health checkup to maintain your health score.',
}

const mockAppointments = [
  {
    id: '1',
    type: 'video' as const,
    doctorName: 'Dr. Rajesh Patel',
    specialty: 'Interventional Cardiologist',
    hospital: 'Apollo Hospital, Chennai',
    date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    time: '10:00 AM IST',
    purpose: 'Post-surgery review (Day 30)',
  },
  {
    id: '2',
    type: 'in-person' as const,
    doctorName: 'Dr. Somchai',
    specialty: 'Dental Surgeon',
    hospital: 'Dental Excellence, Bangkok',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    time: '2:00 PM ICT',
    purpose: 'Implant consultation',
  },
]

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <WelcomeHeader name={mockUser.name} avatar={mockUser.avatar} />

      {/* Stats Cards */}
      <StatsCards stats={mockStats} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Active Treatments & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <ActiveTreatments treatments={mockTreatments} />
          <RecentActivity activities={mockActivities} />
        </div>

        {/* Right Column - Health Score & Appointments */}
        <div className="space-y-6">
          <HealthScore
            score={mockHealthScore.score}
            breakdown={mockHealthScore.breakdown}
            recommendation={mockHealthScore.recommendation}
          />
          <UpcomingAppointments appointments={mockAppointments} />
        </div>
      </div>
    </div>
  )
}
