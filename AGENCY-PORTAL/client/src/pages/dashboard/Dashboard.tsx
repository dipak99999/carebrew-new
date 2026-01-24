import { Link } from 'react-router-dom'
import {
  Users,
  Calendar,
  DollarSign,
  Building2,
  TrendingUp,
  TrendingDown,
  Clock,
  FileText,
  Send,
  BarChart3,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Bell,
  ArrowRight,
  UserPlus,
  Plane,
  Stethoscope,
  ClipboardList,
  Heart,
  Activity,
  Loader2,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useDashboardStats } from '@/hooks/useAnalytics'
import { useAuth } from '@/contexts/AuthContext'

// Mock Data
const agencyCoordinator = {
  name: 'Sarah Mitchell',
  role: 'Senior Agency Coordinator',
  avatar: '',
}

const statsData = [
  {
    title: 'Active Patients',
    value: 147,
    trend: 12,
    trendUp: true,
    icon: Users,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    title: 'Pending Bookings',
    value: 23,
    trend: null,
    trendUp: null,
    icon: Calendar,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
  },
  {
    title: 'Monthly Revenue',
    value: '$284,500',
    trend: 8.2,
    trendUp: true,
    icon: DollarSign,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  {
    title: 'Partner Hospitals',
    value: 32,
    trend: 2,
    trendUp: true,
    icon: Building2,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
]

const pipelineData = [
  {
    stage: 'Inquiry',
    description: 'New patients',
    count: 18,
    icon: ClipboardList,
    color: 'bg-slate-500',
    percentage: 12,
  },
  {
    stage: 'Documentation',
    description: 'Collecting docs',
    count: 24,
    icon: FileText,
    color: 'bg-blue-500',
    percentage: 16,
  },
  {
    stage: 'Hospital Selection',
    description: 'Matching hospitals',
    count: 31,
    icon: Building2,
    color: 'bg-indigo-500',
    percentage: 21,
  },
  {
    stage: 'Treatment Scheduled',
    description: 'Confirmed dates',
    count: 28,
    icon: Calendar,
    color: 'bg-violet-500',
    percentage: 19,
  },
  {
    stage: 'In Treatment',
    description: 'Currently abroad',
    count: 35,
    icon: Stethoscope,
    color: 'bg-emerald-500',
    percentage: 24,
  },
  {
    stage: 'Post-Care',
    description: 'Follow-up phase',
    count: 11,
    icon: Heart,
    color: 'bg-rose-500',
    percentage: 8,
  },
]

const alertsData = [
  {
    id: 1,
    type: 'urgent',
    title: 'Visa Expiring Soon',
    description: 'Patient Ahmad Hassan - visa expires in 3 days',
    time: '10 min ago',
    icon: AlertCircle,
  },
  {
    id: 2,
    type: 'request',
    title: 'Document Request',
    description: 'Maria Santos needs medical records uploaded',
    time: '25 min ago',
    icon: FileText,
  },
  {
    id: 3,
    type: 'response',
    title: 'Hospital Response Received',
    description: 'Apollo Hospital approved treatment proposal',
    time: '1 hour ago',
    icon: CheckCircle2,
  },
  {
    id: 4,
    type: 'urgent',
    title: 'Flight Rescheduling Needed',
    description: 'Patient John Doe - surgery date changed',
    time: '2 hours ago',
    icon: Plane,
  },
  {
    id: 5,
    type: 'request',
    title: 'New Patient Inquiry',
    description: 'Chen Wei requesting cardiac consultation',
    time: '3 hours ago',
    icon: UserPlus,
  },
]

const quickActions = [
  {
    title: 'Add Patient',
    description: 'Register new patient',
    icon: UserPlus,
    href: '/patients/add',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    title: 'Send Inquiry',
    description: 'Contact hospital',
    icon: Send,
    href: '/hospitals/inquiry',
    color: 'text-green-600',
    bgColor: 'bg-green-50 hover:bg-green-100',
  },
  {
    title: 'View Calendar',
    description: 'Check schedule',
    icon: Calendar,
    href: '/treatments/scheduling',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 hover:bg-purple-100',
  },
  {
    title: 'Generate Report',
    description: 'Export analytics',
    icon: BarChart3,
    href: '/analytics',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50 hover:bg-amber-100',
  },
]

const recentActivityData = [
  {
    id: 1,
    action: 'Patient Added',
    description: 'Emma Thompson was added to the system',
    user: 'Sarah Mitchell',
    avatar: '',
    time: '5 min ago',
  },
  {
    id: 2,
    action: 'Proposal Sent',
    description: 'Treatment proposal sent to Bumrungrad Hospital',
    user: 'Mike Chen',
    avatar: '',
    time: '15 min ago',
  },
  {
    id: 3,
    action: 'Document Uploaded',
    description: 'Medical records uploaded for James Wilson',
    user: 'Sarah Mitchell',
    avatar: '',
    time: '32 min ago',
  },
  {
    id: 4,
    action: 'Payment Received',
    description: '$12,500 payment confirmed from patient family',
    user: 'Finance Team',
    avatar: '',
    time: '1 hour ago',
  },
  {
    id: 5,
    action: 'Travel Booked',
    description: 'Flight and hotel booked for Aisha Patel',
    user: 'Lisa Wong',
    avatar: '',
    time: '2 hours ago',
  },
  {
    id: 6,
    action: 'Treatment Completed',
    description: 'Robert Kim completed cardiac surgery at Apollo',
    user: 'Sarah Mitchell',
    avatar: '',
    time: '3 hours ago',
  },
]

function getAlertBadgeVariant(type: string) {
  switch (type) {
    case 'urgent':
      return 'destructive'
    case 'request':
      return 'warning'
    case 'response':
      return 'success'
    default:
      return 'secondary'
  }
}

function getAlertBadgeText(type: string) {
  switch (type) {
    case 'urgent':
      return 'Urgent'
    case 'request':
      return 'Request'
    case 'response':
      return 'Response'
    default:
      return type
  }
}

export default function Dashboard() {
  const { user } = useAuth()
  const { data: dashboardData, isLoading, isError } = useDashboardStats()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <Card className="p-6">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
          <h3 className="text-lg font-semibold">Failed to load dashboard</h3>
          <p className="text-muted-foreground">Please try refreshing the page</p>
        </div>
      </Card>
    )
  }

  const stats = dashboardData?.stats || {}
  const pipelineData = dashboardData?.pipeline || []
  const recentActivity = dashboardData?.recentActivity || []
  const alerts = dashboardData?.alerts || []

  const totalPipelinePatients = pipelineData.reduce((sum: number, stage: any) => sum + (stage.count || 0), 0)

  const statsData = [
    {
      title: 'Active Patients',
      value: stats.activePatients || 0,
      trend: stats.activePatientsChange,
      trendUp: (stats.activePatientsChange || 0) > 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Pending Bookings',
      value: stats.pendingBookings || 0,
      trend: null,
      trendUp: null,
      icon: Calendar,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      title: 'Monthly Revenue',
      value: stats.monthlyRevenue ? `$${stats.monthlyRevenue.toLocaleString()}` : '$0',
      trend: stats.revenueChange,
      trendUp: (stats.revenueChange || 0) > 0,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Partner Hospitals',
      value: stats.partnerHospitals || 0,
      trend: stats.hospitalsChange,
      trendUp: (stats.hospitalsChange || 0) > 0,
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {user?.firstName || 'User'}
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your patients today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Bell className="mr-2 h-4 w-4" />
            Notifications
          </Button>
          <Button size="sm">
            <Activity className="mr-2 h-4 w-4" />
            Live Status
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsData.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    {stat.trend !== null && (
                      <div className="flex items-center gap-1 text-sm">
                        {stat.trendUp ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                        <span
                          className={
                            stat.trendUp ? 'text-green-600' : 'text-red-600'
                          }
                        >
                          {stat.trend}%
                        </span>
                        <span className="text-muted-foreground">vs last month</span>
                      </div>
                    )}
                  </div>
                  <div className={`rounded-full p-3 ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Pipeline Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Patient Pipeline</CardTitle>
              <CardDescription>
                Track patients through each stage of their medical journey
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-sm">
              {totalPipelinePatients} Total Patients
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {pipelineData.map((stage) => {
              const Icon = stage.icon
              return (
                <div
                  key={stage.stage}
                  className="relative rounded-xl border bg-card p-4 transition-all hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 ${stage.color}`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{stage.stage}</p>
                      <p className="text-xs text-muted-foreground">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-end justify-between">
                      <span className="text-3xl font-bold">{stage.count}</span>
                      <span className="text-sm text-muted-foreground">
                        {stage.percentage}%
                      </span>
                    </div>
                    <Progress value={stage.percentage} className="mt-2 h-1.5" />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Alerts */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Recent Alerts
                </CardTitle>
                <CardDescription>
                  Items requiring your attention
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/messages">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[320px] pr-4">
              <div className="space-y-4">
                {alerts.map((alert: any) => {
                  const Icon = alert.icon || AlertCircle
                  return (
                    <div
                      key={alert.id}
                      className="flex items-start gap-4 rounded-lg border p-4 transition-all hover:bg-accent/50"
                    >
                      <div
                        className={`rounded-full p-2 ${
                          alert.type === 'urgent'
                            ? 'bg-red-100 text-red-600'
                            : alert.type === 'request'
                            ? 'bg-amber-100 text-amber-600'
                            : 'bg-green-100 text-green-600'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{alert.title}</p>
                          <Badge variant={getAlertBadgeVariant(alert.type)}>
                            {getAlertBadgeText(alert.type)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {alert.description}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {alert.time}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks at your fingertips</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Link
                    key={action.title}
                    to={action.href}
                    className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-4 text-center transition-all ${action.bgColor}`}
                  >
                    <div className={`rounded-full p-2 ${action.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{action.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {action.description}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>

            <Separator className="my-6" />

            {/* Additional Quick Stats */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground">
                Today's Overview
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Unread Messages</span>
                  </div>
                  <Badge variant="secondary">12</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Appointments Today</span>
                  </div>
                  <Badge variant="secondary">5</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Pending Documents</span>
                  </div>
                  <Badge variant="warning">8</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Urgent Tasks</span>
                  </div>
                  <Badge variant="destructive">3</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Latest updates from your team
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              View All Activity
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-5 top-0 h-full w-px bg-border" />

            <div className="space-y-6">
              {recentActivity.map((activity: any, index: number) => (
                <div key={activity.id || index} className="relative flex gap-4 pl-10">
                  {/* Timeline dot */}
                  <div className="absolute left-3.5 top-1 h-3 w-3 rounded-full border-2 border-primary bg-background" />

                  <Avatar className="h-10 w-10">
                    <AvatarImage src={activity.avatar} />
                    <AvatarFallback>
                      {activity.user
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{activity.action}</p>
                      <span className="text-xs text-muted-foreground">
                        {activity.time}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      by {activity.user}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
