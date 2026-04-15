import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/contexts/AuthContext'
import {
  Users,
  ClipboardList,
  Video,
  MessageSquare,
  Calendar,
  AlertCircle,
  FileText,
  Bell,
  ArrowUpRight,
  ChevronRight,
  Activity,
  Clock,
  MapPin,
} from 'lucide-react'

// Mock Data
const mockStats = {
  totalCases: 24,
  activeCases: 12,
  pendingProposals: 8,
  appointmentsToday: 5,
}

const mockNewRequests = [
  {
    id: '1',
    patientName: 'Sarah Johnson',
    age: 45,
    location: 'New York, USA',
    inquiry: 'Cardiac Surgery Consultation',
    urgency: 'high',
    submittedAt: '2 hours ago',
  },
  {
    id: '2',
    patientName: 'Mohammed Al-Rashid',
    age: 52,
    location: 'Dubai, UAE',
    inquiry: 'Orthopedic Surgery - Knee Replacement',
    urgency: 'medium',
    submittedAt: '5 hours ago',
  },
  {
    id: '3',
    patientName: 'Emily Chen',
    age: 38,
    location: 'Singapore',
    inquiry: 'Oncology Consultation',
    urgency: 'high',
    submittedAt: '1 day ago',
  },
]

const mockActiveCases = [
  {
    id: '1',
    patientName: 'John Smith',
    procedure: 'Hip Replacement Surgery',
    status: 'under_care',
    stage: 'Treatment Plan Submitted',
    nextAction: 'Awaiting patient approval',
    progress: 65,
  },
  {
    id: '2',
    patientName: 'Maria Garcia',
    procedure: 'Spinal Fusion',
    status: 'under_care',
    stage: 'Pre-operative Assessment',
    nextAction: 'Schedule pre-op tests',
    progress: 40,
  },
  {
    id: '3',
    patientName: 'Robert Taylor',
    procedure: 'Cardiac Bypass',
    status: 'under_care',
    stage: 'Post-operative Care',
    nextAction: 'Follow-up consultation',
    progress: 85,
  },
]

const mockAppointments = [
  {
    id: '1',
    patientName: 'Lisa Anderson',
    type: 'video',
    time: '10:00 AM',
    duration: 30,
    reason: 'Post-surgery follow-up',
    status: 'upcoming',
  },
  {
    id: '2',
    patientName: 'David Kim',
    type: 'video',
    time: '02:30 PM',
    duration: 45,
    reason: 'Initial consultation',
    status: 'upcoming',
  },
  {
    id: '3',
    patientName: 'Anna Petrova',
    type: 'video',
    time: '04:00 PM',
    duration: 30,
    reason: 'Treatment plan review',
    status: 'upcoming',
  },
]

const mockAlerts = [
  {
    id: '1',
    type: 'urgent',
    title: 'Urgent Patient Message',
    message: 'Sarah Johnson sent a message regarding post-op pain',
    time: '15 min ago',
  },
  {
    id: '2',
    type: 'document',
    title: 'New Document Upload',
    message: 'John Smith uploaded lab reports',
    time: '1 hour ago',
  },
  {
    id: '3',
    type: 'appointment',
    title: 'Upcoming Appointment',
    message: 'Video consultation with Lisa Anderson in 2 hours',
    time: '2 hours ago',
  },
]

export default function Dashboard() {
  const { doctor } = useAuth()
  const today = new Date()
  const greeting =
    today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {greeting}, Dr. {doctor?.lastName || 'doe'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="lg" asChild>
            <Link to="/doctor/schedule">
              <Calendar className="h-4 w-4 mr-2" />
              View Schedule
            </Link>
          </Button>
          <Button size="lg" asChild>
            <Link to="/doctor/cases">
              <Users className="h-4 w-4 mr-2" />
              New Requests ({mockNewRequests.length})
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Cases</p>
                <p className="text-3xl font-bold mt-2">{mockStats.totalCases}</p>
                <p className="text-xs text-success mt-1">↑ 12% from last month</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Pending Proposals</p>
                <p className="text-3xl font-bold mt-2">{mockStats.pendingProposals}</p>
                <p className="text-xs text-warning mt-1">↓ 3% from last week</p>
              </div>
              <div className="p-4 rounded-2xl bg-warning/10">
                <ClipboardList className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Consultations Completed</p>
                <p className="text-3xl font-bold mt-2">{mockStats.appointmentsToday}</p>
                <p className="text-xs text-success mt-1">↑ 8% from yesterday</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <Video className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">New Requests</p>
                <p className="text-3xl font-bold mt-2">{mockNewRequests.length}</p>
                <p className="text-xs text-info mt-1">Awaiting your review</p>
              </div>
              <div className="p-4 rounded-2xl bg-info/10">
                <Bell className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Upcoming Appointments</CardTitle>
                <CardDescription className="mt-1">Today's scheduled consultations</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/schedule">
                  View All
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10">
                    <Video className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-base">{appointment.patientName}</h3>
                      <Badge variant="outline" className="text-xs">
                        <Video className="h-3 w-3 mr-1" />
                        Video Call
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <p className="font-semibold text-base">{appointment.time}</p>
                      <p className="text-xs text-muted-foreground">{appointment.duration} minutes</p>
                    </div>
                    <Button size="sm" className="w-full">
                      Join Call
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Alerts</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/notifications">
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-xl transition-all hover:shadow-md',
                    alert.type === 'urgent'
                      ? 'bg-destructive/10 border border-destructive/30'
                      : 'bg-muted/50 border border-border'
                  )}
                >
                  <div
                    className={cn(
                      'p-2 rounded-lg mt-0.5',
                      alert.type === 'urgent' ? 'bg-destructive/20' : 'bg-primary/10'
                    )}
                  >
                    {alert.type === 'urgent' ? (
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    ) : alert.type === 'document' ? (
                      <FileText className="h-4 w-4 text-primary" />
                    ) : (
                      <Bell className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.message}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{alert.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Patient Requests */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">New Requests</CardTitle>
                <CardDescription className="mt-1">Incoming treatment inquiries</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/cases">
                  View All
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockNewRequests.map((request) => (
                <Link
                  key={request.id}
                  to={`/doctor/cases/${request.id}`}
                  className="flex items-start gap-4 p-4 rounded-xl border border-border hover:border-primary/50 hover:shadow-md transition-all cursor-pointer block"
                >
                  <Avatar className="h-12 w-12 mt-1 ring-2 ring-primary/10">
                    <AvatarFallback className="text-sm font-semibold">
                      {request.patientName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{request.patientName}</h3>
                      <Badge
                        variant={request.urgency === 'high' ? 'destructive' : 'default'}
                        className="text-xs"
                      >
                        {request.urgency === 'high' ? 'Urgent' : 'Medium'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <span>{request.age} years</span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span>{request.location}</span>
                      </div>
                    </div>
                    <p className="text-sm font-medium">{request.inquiry}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{request.submittedAt}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Cases */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Active Cases</CardTitle>
                <CardDescription className="mt-1">Patients currently under care</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/cases">
                  View All
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockActiveCases.map((caseItem) => (
                <Link
                  key={caseItem.id}
                  to={`/doctor/cases/${caseItem.id}`}
                  className="flex items-start gap-4 p-4 rounded-xl border border-border hover:border-primary/50 hover:shadow-md transition-all cursor-pointer block"
                >
                  <div className="p-3 rounded-xl bg-gradient-to-br from-success/20 to-success/10 mt-1">
                    <Activity className="h-6 w-6 text-success" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1">{caseItem.patientName}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{caseItem.procedure}</p>
                    <Badge variant="outline" className="text-xs mb-3">
                      {caseItem.stage}
                    </Badge>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{caseItem.progress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-success transition-all"
                          style={{ width: `${caseItem.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        <span className="font-medium">Next:</span> {caseItem.nextAction}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Quick Actions</CardTitle>
          <CardDescription>Frequently used features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/doctor/treatments/create" className="block group">
              <div className="flex flex-col items-center gap-4 p-6 rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer bg-gradient-to-br from-background to-muted/20">
                <div className="p-4 rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <ClipboardList className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center">
                  <p className="font-semibold">Create Proposal</p>
                  <p className="text-xs text-muted-foreground mt-1">Build treatment plan</p>
                </div>
              </div>
            </Link>

            <Link to="/doctor/records" className="block group">
              <div className="flex flex-col items-center gap-4 p-6 rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer bg-gradient-to-br from-background to-muted/20">
                <div className="p-4 rounded-2xl bg-success/10 group-hover:bg-success/20 transition-colors">
                  <FileText className="h-8 w-8 text-success" />
                </div>
                <div className="text-center">
                  <p className="font-semibold">Shared Records</p>
                  <p className="text-xs text-muted-foreground mt-1">View patient files</p>
                </div>
              </div>
            </Link>

            <Link to="/doctor/messages" className="block group">
              <div className="flex flex-col items-center gap-4 p-6 rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer bg-gradient-to-br from-background to-muted/20">
                <div className="p-4 rounded-2xl bg-info/10 group-hover:bg-info/20 transition-colors">
                  <MessageSquare className="h-8 w-8 text-info" />
                </div>
                <div className="text-center">
                  <p className="font-semibold">Patient Messages</p>
                  <p className="text-xs text-muted-foreground mt-1">Secure chat</p>
                </div>
              </div>
            </Link>

            <Link to="/doctor/schedule" className="block group">
              <div className="flex flex-col items-center gap-4 p-6 rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer bg-gradient-to-br from-background to-muted/20">
                <div className="p-4 rounded-2xl bg-warning/10 group-hover:bg-warning/20 transition-colors">
                  <Calendar className="h-8 w-8 text-warning" />
                </div>
                <div className="text-center">
                  <p className="font-semibold">Appointment Calendar</p>
                  <p className="text-xs text-muted-foreground mt-1">View/manage</p>
                </div>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
