import { useEffect, useState, useMemo } from 'react'
import { WelcomeHeader } from '@/components/dashboard/WelcomeHeader'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { ActiveTreatments } from '@/components/dashboard/ActiveTreatments'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { HealthScore } from '@/components/dashboard/HealthScore'
import { UpcomingAppointments } from '@/components/dashboard/UpcomingAppointments'
import { NotificationCenter, Notification } from '@/components/dashboard/NotificationCenter'
import { authService } from '@/services/auth.service'
import { treatmentsService } from '@/services/treatments.service'
import { healthWalletService } from '@/services/health-wallet.service'
import { messagesService } from '@/services/messages.service'
import { followUpService } from '@/services/follow-up.service'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Activity, Bell, FileText, Stethoscope } from 'lucide-react'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState({
    nextAppointment: '',
    nextAppointmentTime: '',
    totalRecords: 0,
    recordsTrend: 0,
    unreadMessages: 0,
    healthScore: 0,
    healthScoreTrend: 0,
  })
  const [treatments, setTreatments] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [healthScore, setHealthScore] = useState({
    score: 0,
    previousScore: 0,
    breakdown: {
      vitals: 0,
      labs: 0,
      imaging: 0,
      lifestyle: 0,
    },
    previousBreakdown: {
      vitals: 0,
      labs: 0,
      imaging: 0,
      lifestyle: 0,
    },
    recommendation: '',
    lastUpdated: '',
  })

  useEffect(() => {
    loadDashboardData()
  }, [])

  // Generate dynamic notifications based on data
  const generateNotifications = (
    appointments: any[],
    unreadMessages: number,
    records: any[]
  ): Notification[] => {
    const notifs: Notification[] = []
    const now = new Date()

    // Appointment reminders
    appointments.forEach((appt: any, index: number) => {
      const apptDate = new Date(appt.date)
      const daysDiff = Math.ceil((apptDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

      if (daysDiff <= 3 && daysDiff >= 0) {
        notifs.push({
          id: `appt-${appt.id || index}`,
          type: 'appointment_reminder',
          title: `Upcoming: ${appt.doctorName}`,
          description: `${appt.specialty} appointment ${daysDiff === 0 ? 'today' : daysDiff === 1 ? 'tomorrow' : `in ${daysDiff} days`} at ${appt.time}`,
          timestamp: new Date(now.getTime() - (index * 60000)).toISOString(),
          isRead: false,
          priority: daysDiff === 0 ? 'urgent' : daysDiff === 1 ? 'high' : 'medium',
          actionUrl: '/follow-up',
          actionLabel: 'View Details'
        })
      }
    })

    // Message notification
    if (unreadMessages > 0) {
      notifs.push({
        id: 'messages-unread',
        type: 'message_received',
        title: `${unreadMessages} Unread Message${unreadMessages > 1 ? 's' : ''}`,
        description: 'You have new messages from your care team',
        timestamp: new Date(now.getTime() - 120000).toISOString(),
        isRead: false,
        priority: 'medium',
        actionUrl: '/messages',
        actionLabel: 'Read Messages'
      })
    }

    // Health tip notification
    notifs.push({
      id: 'health-tip',
      type: 'health_alert',
      title: 'Daily Health Check',
      description: 'Remember to log your daily vitals and medication intake',
      timestamp: new Date(now.getTime() - 3600000).toISOString(),
      isRead: true,
      priority: 'low',
      actionUrl: '/health-wallet',
      actionLabel: 'Log Now'
    })

    // Follow-up reminder (sample)
    notifs.push({
      id: 'followup-1',
      type: 'follow_up_needed',
      title: 'Follow-up Required',
      description: 'Schedule your follow-up appointment for your last visit',
      timestamp: new Date(now.getTime() - 86400000).toISOString(),
      isRead: true,
      priority: 'medium',
      actionUrl: '/find-care',
      actionLabel: 'Schedule'
    })

    // Lab results notification (sample)
    if (records.length > 0) {
      notifs.push({
        id: 'lab-results',
        type: 'lab_results',
        title: 'Lab Results Available',
        description: 'Your recent lab results have been uploaded to your health wallet',
        timestamp: new Date(now.getTime() - 172800000).toISOString(),
        isRead: true,
        priority: 'low',
        actionUrl: '/health-wallet',
        actionLabel: 'View Results'
      })
    }

    return notifs.sort((a, b) => {
      // Sort by read status first, then by priority, then by timestamp
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      }
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    })
  }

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
      setAppointments(upcomingAppts.slice(0, 3))

      // Format next appointment time
      const nextAppt = upcomingAppts[0]
      let nextAppointmentTime = ''
      if (nextAppt) {
        const apptDate = new Date(nextAppt.date)
        const today = new Date()
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        if (apptDate.toDateString() === today.toDateString()) {
          nextAppointmentTime = `Today, ${nextAppt.time}`
        } else if (apptDate.toDateString() === tomorrow.toDateString()) {
          nextAppointmentTime = `Tomorrow, ${nextAppt.time}`
        } else {
          nextAppointmentTime = `${apptDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${nextAppt.time}`
        }
      }

      // Set stats with dynamic data
      setStats({
        nextAppointment: nextAppt?.doctorName || 'No appointments',
        nextAppointmentTime: nextAppointmentTime || 'Schedule a visit',
        totalRecords: records.length,
        recordsTrend: records.length > 5 ? 12 : 0, // Sample trend
        unreadMessages: unreadCount,
        healthScore: 78,
        healthScoreTrend: 3, // Sample trend - up 3 points
      })

      // Generate notifications
      const dynamicNotifications = generateNotifications(upcomingAppts, unreadCount, records)
      setNotifications(dynamicNotifications)

      // Load recent activities
      // For now, creating sample activities based on real data
      const recentActivities: any[] = []
      if (records.length > 0) {
        const lastRecord = records[0]
        recentActivities.push({
          id: 'record-1',
          type: 'document_uploaded',
          title: 'Document Uploaded',
          description: lastRecord.name || 'New medical record added to your wallet',
          timestamp: lastRecord.createdAt || new Date().toISOString(),
        })
      }
      if (unreadCount > 0) {
        recentActivities.push({
          id: 'message-1',
          type: 'message_received',
          title: 'New Message',
          description: 'You have a new message from your provider',
          timestamp: new Date().toISOString(),
        })
      }
      setActivities(recentActivities)

      // Calculate health score with trends
      const currentScore = 78
      const previousScore = 75
      setHealthScore({
        score: currentScore,
        previousScore: previousScore,
        breakdown: {
          vitals: 85,
          labs: 72,
          imaging: 80,
          lifestyle: 75,
        },
        previousBreakdown: {
          vitals: 82,
          labs: 70,
          imaging: 78,
          lifestyle: 70,
        },
        recommendation: 'Based on your recent lab results, increasing your daily water intake and adding a 15-minute walk could improve your cardiovascular health score by up to 5 points.',
        lastUpdated: 'today',
      })

      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load dashboard data:', error)
      toast.error('Failed to load dashboard data')
      setLoading(false)
    }
  }

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    )
  }

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  // Calculate unread notification count
  const unreadNotificationCount = useMemo(
    () => notifications.filter(n => !n.isRead).length,
    [notifications]
  )

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Activity className="h-6 w-6 text-primary animate-pulse" />
          </div>
        </div>
        <p className="text-muted-foreground animate-pulse">Loading your dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header - Enhanced with health score and notifications */}
      <WelcomeHeader
        name={user ? `${user.firstName} ${user.lastName}` : 'User'}
        avatar={user?.avatar || user?.profilePicture}
        healthScore={stats.healthScore}
        notificationCount={unreadNotificationCount}
      />

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Content Grid - Reorganized Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column - Main Content */}
        <div className="xl:col-span-8 space-y-6">
          {/* Tabbed Section for Activity and Notifications */}
          <Tabs defaultValue="activity" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="activity" className="gap-2">
                <FileText className="h-4 w-4" />
                Recent Activity
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2 relative">
                <Bell className="h-4 w-4" />
                Notifications
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                    {unreadNotificationCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="activity" className="mt-0">
              <RecentActivity activities={activities} />
            </TabsContent>
            <TabsContent value="notifications" className="mt-0">
              <NotificationCenter
                notifications={notifications}
                onMarkAsRead={handleMarkNotificationAsRead}
                onDismiss={handleDismissNotification}
                maxVisible={5}
              />
            </TabsContent>
          </Tabs>

          {/* Active Treatments */}
          <ActiveTreatments treatments={treatments} />
        </div>

        {/* Right Column - Health Score & Appointments */}
        <div className="xl:col-span-4 space-y-6">
          {/* Health Score Card - Enhanced */}
          <HealthScore
            score={healthScore.score}
            previousScore={healthScore.previousScore}
            breakdown={healthScore.breakdown}
            previousBreakdown={healthScore.previousBreakdown}
            recommendation={healthScore.recommendation}
            lastUpdated={healthScore.lastUpdated}
          />

          {/* Upcoming Appointments */}
          <UpcomingAppointments appointments={appointments} />
        </div>
      </div>
    </div>
  )
}
