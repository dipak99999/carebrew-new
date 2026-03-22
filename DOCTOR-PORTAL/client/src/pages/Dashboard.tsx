import { Link } from 'react-router-dom'
import { cn, formatDate, formatTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/contexts/AuthContext'
import { useDashboardStats } from '@/hooks/useDashboard'
import { useCases } from '@/hooks/useCases'
import { useAppointments } from '@/hooks/useAppointments'
import { useNotifications } from '@/hooks/useNotifications'
import {
  Users,
  ClipboardList,
  Video,
  MessageSquare,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  TrendingUp,
  FileText,
  Bell,
  User,
  Shield,
  Star,
  ArrowUpRight,
  Loader2,
} from 'lucide-react'

export default function Dashboard() {
  const { doctor } = useAuth()
  const { data: dashboardStats, isLoading: statsLoading } = useDashboardStats()
  const { data: casesData, isLoading: casesLoading } = useCases({ status: 'new', limit: 3 })
  const { data: appointmentsData, isLoading: appointmentsLoading } = useAppointments({
    upcomingOnly: true,
    limit: 3
  })
  const { data: notificationsData, isLoading: notificationsLoading } = useNotifications(true)

  const today = new Date()
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening'

  const stats = {
    patientsThisWeek: dashboardStats?.totalCases || 0,
    pendingProposals: dashboardStats?.totalPlans || 0,
    consultationsCompleted: dashboardStats?.totalAppointments || 0,
    newRequests: casesData?.meta?.total || 0,
  }

  const appointments = (() => { const d = appointmentsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const newCases = (() => { const d = casesData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const notifications = notificationsData?.data?.slice(0, 3) || []

  if (statsLoading && casesLoading && appointmentsLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {greeting}, Dr. {doctor?.lastName || 'Doctor'}
          </h1>
          <p className="text-muted-foreground">
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/schedule">
              <Calendar className="h-4 w-4 mr-2" />
              View Schedule
            </Link>
          </Button>
          <Button asChild>
            <Link to="/cases/new">
              <Users className="h-4 w-4 mr-2" />
              New Requests ({stats.newRequests})
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.patientsThisWeek}</p>
              <p className="text-sm text-muted-foreground">Total Cases</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <ClipboardList className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.pendingProposals}</p>
              <p className="text-sm text-muted-foreground">Treatment Plans</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <Video className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.consultationsCompleted}</p>
              <p className="text-sm text-muted-foreground">Appointments</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Bell className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.newRequests}</p>
              <p className="text-sm text-muted-foreground">New Requests</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <div className="lg:col-span-2 card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Upcoming Appointments</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/schedule">
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
          {appointmentsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No upcoming appointments</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appointment: any) => (
                <div
                  key={appointment.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                    {appointment.isVideoCall ? (
                      <Video className="h-5 w-5 text-primary" />
                    ) : (
                      <User className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{appointment.patientInfo?.patientName || 'Patient'}</h3>
                      <Badge variant={appointment.isVideoCall ? 'info' : 'secondary'}>
                        {appointment.isVideoCall ? 'Video Call' : 'In-Person'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{appointment.reasonForVisit || appointment.title}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatTime(appointment.scheduledAt)}</p>
                    <p className="text-sm text-muted-foreground">{appointment.duration} min</p>
                  </div>
                  <Button size="sm" asChild>
                    <Link to={`/schedule`}>
                      {appointment.isVideoCall ? 'Join Call' : 'View'}
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Alerts & Notifications */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Alerts</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/notifications">View All</Link>
            </Button>
          </div>
          {notificationsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No new notifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification: any) => (
                <div
                  key={notification.id}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-lg',
                    notification.priority === 'urgent' ? 'bg-destructive/10' : 'bg-muted/50'
                  )}
                >
                  <div className={cn(
                    'p-1.5 rounded-full',
                    notification.priority === 'urgent' ? 'bg-destructive/20' : 'bg-primary/10'
                  )}>
                    {notification.type === 'message' ? (
                      <MessageSquare className="h-4 w-4 text-primary" />
                    ) : notification.type === 'appointment' ? (
                      <Calendar className="h-4 w-4 text-primary" />
                    ) : (
                      <Bell className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{notification.title}</p>
                    <p className="text-xs text-muted-foreground">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {getRelativeTime(notification.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Patient Requests */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">New Patient Requests</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/cases/new">
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
          {casesLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : newCases.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No new requests</p>
            </div>
          ) : (
            <div className="space-y-3">
              {newCases.map((request: any) => (
                <Link
                  key={request.id}
                  to={`/cases/${request.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer block"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {request.patientName?.split(' ').map((n: string) => n[0]).join('') || 'PT'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium truncate">{request.patientName}</h3>
                      <Badge variant={request.urgency === 'high' ? 'destructive' : 'warning'} className="shrink-0">
                        {request.urgency === 'high' ? 'Urgent' : 'Medium'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {request.caseTitle || request.chiefComplaint}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {getRelativeTime(request.createdAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="card-dashboard p-6">
          <h2 className="text-lg font-semibold mb-4">Performance Overview</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Total Cases</span>
                <span className="font-medium">{stats.patientsThisWeek}</span>
              </div>
              <Progress value={75} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Treatment Plans</span>
                <span className="font-medium">{stats.pendingProposals}</span>
              </div>
              <Progress value={60} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Appointments</span>
                <span className="font-medium">{stats.consultationsCompleted}</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Response Time</span>
                <span className="font-medium flex items-center gap-1">
                  Excellent <Star className="h-3 w-3 fill-warning text-warning" />
                </span>
              </div>
              <Progress value={95} className="h-2" />
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">{stats.patientsThisWeek + stats.consultationsCompleted}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-success flex items-center gap-1">
                  <TrendingUp className="h-4 w-4" />
                  +12%
                </p>
                <p className="text-xs text-muted-foreground">vs last month</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
