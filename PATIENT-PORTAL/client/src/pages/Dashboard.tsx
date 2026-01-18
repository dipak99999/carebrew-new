import { useEffect, useState } from 'react'
import { WelcomeHeader } from '@/components/dashboard/WelcomeHeader'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { ActiveTreatments } from '@/components/dashboard/ActiveTreatments'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { HealthScore } from '@/components/dashboard/HealthScore'
import { UpcomingAppointments } from '@/components/dashboard/UpcomingAppointments'
import { authService } from '@/services/auth.service'
import { treatmentsService } from '@/services/treatments.service'
import { healthWalletService } from '@/services/health-wallet.service'
import { messagesService } from '@/services/messages.service'
import { followUpService } from '@/services/follow-up.service'
import { toast } from 'sonner'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({
    nextAppointment: '',
    totalRecords: 0,
    unreadMessages: 0,
    healthScore: 0,
  })
  const [treatments, setTreatments] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [healthScore, setHealthScore] = useState({
    score: 0,
    breakdown: {
      vitals: 0,
      labs: 0,
      imaging: 0,
      lifestyle: 0,
    },
    recommendation: '',
  })

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      // Load user data
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)

      // Load treatments
      const treatmentsData = await treatmentsService.getTreatments()
      const activeTreatments = treatmentsData.filter(
        (t: any) => t.status !== 'completed' && t.status !== 'cancelled'
      ).slice(0, 2)
      setTreatments(activeTreatments)

      // Load medical records count
      const records = await healthWalletService.getRecords()

      // Load unread messages count
      const unreadCount = await messagesService.getUnreadCount()

      // Load upcoming appointments
      const upcomingAppts = await followUpService.getUpcomingAppointments()
      setAppointments(upcomingAppts.slice(0, 2))

      // Set stats
      setStats({
        nextAppointment: upcomingAppts[0]?.doctorName || 'No appointments',
        totalRecords: records.length,
        unreadMessages: unreadCount,
        healthScore: 78, // TODO: Calculate from medical data
      })

      // TODO: Load recent activities from backend
      // For now, using empty array - will be populated when activity log API is ready
      setActivities([])

      // TODO: Calculate health score from medical records
      setHealthScore({
        score: 78,
        breakdown: {
          vitals: 85,
          labs: 72,
          imaging: 80,
          lifestyle: 75,
        },
        recommendation: 'Schedule your annual health checkup to maintain your health score.',
      })

      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load dashboard data:', error)
      toast.error('Failed to load dashboard data')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <WelcomeHeader
        name={user ? `${user.firstName} ${user.lastName}` : 'User'}
        avatar={user?.avatar}
      />

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Active Treatments & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <ActiveTreatments treatments={treatments} />
          <RecentActivity activities={activities} />
        </div>

        {/* Right Column - Health Score & Appointments */}
        <div className="space-y-6">
          <HealthScore
            score={healthScore.score}
            breakdown={healthScore.breakdown}
            recommendation={healthScore.recommendation}
          />
          <UpcomingAppointments appointments={appointments} />
        </div>
      </div>
    </div>
  )
}
