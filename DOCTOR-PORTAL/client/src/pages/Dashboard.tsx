import { Link } from 'react-router-dom'
import { cn, formatDate, formatTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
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
} from 'lucide-react'

// Mock data
const mockStats = {
  patientsThisWeek: 24,
  pendingProposals: 8,
  consultationsCompleted: 12,
  newRequests: 5,
}

const mockAppointments = [
  {
    id: '1',
    patientName: 'John Smith',
    type: 'video',
    time: '10:00 AM',
    duration: '30 min',
    status: 'upcoming',
    notes: 'Post-surgery follow-up',
  },
  {
    id: '2',
    patientName: 'Sarah Johnson',
    type: 'in_person',
    time: '11:30 AM',
    duration: '45 min',
    status: 'upcoming',
    notes: 'Initial consultation',
  },
  {
    id: '3',
    patientName: 'Michael Chen',
    type: 'video',
    time: '2:00 PM',
    duration: '30 min',
    status: 'upcoming',
    notes: 'Treatment plan review',
  },
]

const mockNewRequests = [
  {
    id: '1',
    patientName: 'Emma Wilson',
    country: 'United States',
    procedure: 'Cardiac Bypass Surgery',
    urgency: 'high',
    submittedAt: '2024-01-16T08:30:00',
    hasRecords: true,
  },
  {
    id: '2',
    patientName: 'David Brown',
    country: 'United Kingdom',
    procedure: 'Angioplasty',
    urgency: 'medium',
    submittedAt: '2024-01-16T06:15:00',
    hasRecords: true,
  },
  {
    id: '3',
    patientName: 'Lisa Anderson',
    country: 'Australia',
    procedure: 'Heart Valve Replacement',
    urgency: 'medium',
    submittedAt: '2024-01-15T22:00:00',
    hasRecords: false,
  },
]

const mockAlerts = [
  {
    id: '1',
    type: 'urgent',
    message: 'New urgent message from John Smith',
    time: '10 min ago',
  },
  {
    id: '2',
    type: 'document',
    message: 'Sarah Johnson uploaded new lab reports',
    time: '1 hour ago',
  },
  {
    id: '3',
    type: 'review',
    message: 'Treatment proposal awaiting your review',
    time: '2 hours ago',
  },
]

const mockPendingReviews = [
  {
    id: '1',
    patientName: 'Robert Taylor',
    type: 'Lab Results',
    uploadedAt: '2024-01-16T09:00:00',
  },
  {
    id: '2',
    patientName: 'Jennifer Martinez',
    type: 'Medical History',
    uploadedAt: '2024-01-16T07:30:00',
  },
]

export default function Dashboard() {
  const today = new Date()
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{greeting}, Dr. Patel</h1>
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
              New Requests ({mockStats.newRequests})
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
              <p className="text-2xl font-bold">{mockStats.patientsThisWeek}</p>
              <p className="text-sm text-muted-foreground">Patients This Week</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <ClipboardList className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockStats.pendingProposals}</p>
              <p className="text-sm text-muted-foreground">Pending Proposals</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <Video className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockStats.consultationsCompleted}</p>
              <p className="text-sm text-muted-foreground">Consultations Done</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Bell className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockStats.newRequests}</p>
              <p className="text-sm text-muted-foreground">New Requests</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <div className="lg:col-span-2 card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Today's Appointments</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/schedule">
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {mockAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  {appointment.type === 'video' ? (
                    <Video className="h-5 w-5 text-primary" />
                  ) : (
                    <User className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{appointment.patientName}</h3>
                    <Badge variant={appointment.type === 'video' ? 'info' : 'secondary'}>
                      {appointment.type === 'video' ? 'Video Call' : 'In-Person'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{appointment.time}</p>
                  <p className="text-sm text-muted-foreground">{appointment.duration}</p>
                </div>
                <Button size="sm">
                  {appointment.type === 'video' ? 'Join Call' : 'View'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts & Notifications */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Alerts</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/notifications">View All</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {mockAlerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  'flex items-start gap-3 p-3 rounded-lg',
                  alert.type === 'urgent' ? 'bg-destructive/10' : 'bg-muted/50'
                )}
              >
                <div className={cn(
                  'p-1.5 rounded-full',
                  alert.type === 'urgent' ? 'bg-destructive/20' : 'bg-primary/10'
                )}>
                  {alert.type === 'urgent' ? (
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  ) : alert.type === 'document' ? (
                    <FileText className="h-4 w-4 text-primary" />
                  ) : (
                    <ClipboardList className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs text-muted-foreground">{alert.time}</p>
                </div>
              </div>
            ))}
          </div>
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
          <div className="space-y-3">
            {mockNewRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center gap-4 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer"
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {request.patientName.split(' ').map(n => n[0]).join('')}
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
                    {request.procedure}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">{request.country}</span>
                    {request.hasRecords && (
                      <Badge variant="verified" className="text-[10px]">
                        Records Available
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">
                    {getRelativeTime(request.submittedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Reviews */}
        <div className="card-dashboard p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Pending Document Reviews</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/records">
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {mockPendingReviews.map((review) => (
              <div
                key={review.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
              >
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{review.patientName}</h3>
                  <p className="text-sm text-muted-foreground">{review.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    {getRelativeTime(review.uploadedAt)}
                  </p>
                </div>
                <Button variant="outline" size="sm">Review</Button>
              </div>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="mt-6 pt-6 border-t">
            <h3 className="font-medium mb-3">This Month's Performance</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Consultations Completed</span>
                  <span className="font-medium">48/50</span>
                </div>
                <Progress value={96} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Treatment Plans Sent</span>
                  <span className="font-medium">32/40</span>
                </div>
                <Progress value={80} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Patient Satisfaction</span>
                  <span className="font-medium flex items-center gap-1">
                    4.9 <Star className="h-3 w-3 fill-warning text-warning" />
                  </span>
                </div>
                <Progress value={98} className="h-2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
