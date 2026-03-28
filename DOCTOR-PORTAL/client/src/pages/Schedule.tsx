import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Calendar,
  Clock,
  Video,
  User,
  Plus,
  ChevronLeft,
  ChevronRight,
  Settings,
  CheckCircle,
  XCircle,
  Phone,
  MapPin,
  AlertCircle,
  Filter,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type AppointmentType = 'video' | 'in-person'
type AppointmentStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'

interface Appointment {
  id: string
  patientName: string
  patientId: string
  title: string
  type: AppointmentType
  status: AppointmentStatus
  scheduledAt: string
  duration: number // in minutes
  location?: string
  notes?: string
}

const statusConfig = {
  scheduled: { label: 'Scheduled', color: 'border-info bg-info/10 text-info', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'border-success bg-success/10 text-success', icon: CheckCircle },
  in_progress: { label: 'In Progress', color: 'border-warning bg-warning/10 text-warning', icon: Clock },
  completed: { label: 'Completed', color: 'border-secondary bg-secondary/10 text-secondary-foreground', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'border-destructive bg-destructive/10 text-destructive', icon: XCircle },
}

// Mock data
const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientName: 'Sarah Johnson',
    patientId: 'PT-2024-001',
    title: 'Initial Consultation',
    type: 'video',
    status: 'confirmed',
    scheduledAt: '2024-03-28T09:00:00',
    duration: 30,
    notes: 'First-time consultation for knee replacement inquiry',
  },
  {
    id: '2',
    patientName: 'Michael Chen',
    patientId: 'PT-2024-002',
    title: 'Follow-up Consultation',
    type: 'video',
    status: 'scheduled',
    scheduledAt: '2024-03-28T10:30:00',
    duration: 45,
    notes: 'Post-operative check-up',
  },
  {
    id: '3',
    patientName: 'Emma Davis',
    patientId: 'PT-2024-003',
    title: 'Treatment Plan Discussion',
    type: 'in-person',
    status: 'confirmed',
    scheduledAt: '2024-03-28T14:00:00',
    duration: 60,
    location: 'Clinic Room 3',
    notes: 'Discuss spinal surgery options',
  },
  {
    id: '4',
    patientName: 'James Wilson',
    patientId: 'PT-2024-004',
    title: 'Pre-Surgery Assessment',
    type: 'in-person',
    status: 'scheduled',
    scheduledAt: '2024-03-28T15:30:00',
    duration: 30,
    location: 'Clinic Room 1',
  },
  {
    id: '5',
    patientName: 'Olivia Martinez',
    patientId: 'PT-2024-005',
    title: 'Video Consultation',
    type: 'video',
    status: 'scheduled',
    scheduledAt: '2024-03-28T16:00:00',
    duration: 30,
  },
]

export default function Schedule() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [activeView, setActiveView] = useState('day')

  // Calculate stats
  const stats = {
    total: mockAppointments.length,
    pending: mockAppointments.filter((a) => a.status === 'scheduled').length,
    confirmed: mockAppointments.filter((a) => a.status === 'confirmed').length,
    videoConsults: mockAppointments.filter((a) => a.type === 'video').length,
  }

  // Generate time slots (8am - 6pm)
  const timeSlots = Array.from({ length: 11 }, (_, i) => i + 8)

  // Group appointments by hour
  const groupedByHour = mockAppointments.reduce(
    (acc, apt) => {
      const hour = new Date(apt.scheduledAt).getHours()
      if (!acc[hour]) acc[hour] = []
      acc[hour].push(apt)
      return acc
    },
    {} as Record<number, Appointment[]>
  )

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate)
    if (activeView === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1))
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    }
    setSelectedDate(newDate)
  }

  const goToToday = () => {
    setSelectedDate(new Date())
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Schedule</h1>
          <p className="text-muted-foreground mt-1">Appointment calendar, availability settings, and teleconsult slots</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" />
            Availability Settings
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Appointment
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Appointments</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">Today's schedule</p>
              </div>
              <div className="p-4 rounded-2xl bg-info/10">
                <Calendar className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-3xl font-bold mt-2">{stats.pending}</p>
                <p className="text-xs text-warning mt-1">Awaiting confirmation</p>
              </div>
              <div className="p-4 rounded-2xl bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Confirmed</p>
                <p className="text-3xl font-bold mt-2">{stats.confirmed}</p>
                <p className="text-xs text-success mt-1">Ready to start</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Video Consults</p>
                <p className="text-3xl font-bold mt-2">{stats.videoConsults}</p>
                <p className="text-xs text-primary mt-1">Teleconsult slots</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <Video className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calendar Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => navigateDate('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => navigateDate('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <h2 className="text-lg font-semibold">
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </h2>
              <Button variant="ghost" size="sm" onClick={goToToday}>
                Today
              </Button>
            </div>
            <Tabs value={activeView} onValueChange={setActiveView}>
              <TabsList>
                <TabsTrigger value="day">Day</TabsTrigger>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="month">Month</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Grid */}
      <Card>
        <CardContent className="p-0">
          {mockAppointments.length === 0 ? (
            <div className="p-16 text-center">
              <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No appointments</h3>
              <p className="text-muted-foreground mb-4">No appointments scheduled for this day</p>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Schedule Appointment
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {timeSlots.map((hour) => (
                <div key={hour} className="flex">
                  <div className="w-32 py-4 px-4 text-sm font-medium text-muted-foreground shrink-0 border-r bg-muted/20">
                    {hour === 12 ? '12:00 PM' : hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`}
                  </div>
                  <div className="flex-1 min-h-[100px] p-3">
                    {groupedByHour[hour]?.map((appointment) => {
                      const statusInfo = statusConfig[appointment.status]
                      const StatusIcon = statusInfo.icon
                      const time = new Date(appointment.scheduledAt)
                      const minutes = time.getMinutes()

                      return (
                        <Card
                          key={appointment.id}
                          className="mb-3 hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              {/* Patient Avatar */}
                              <Avatar className="h-12 w-12 ring-2 ring-primary/10">
                                <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                                  {appointment.patientName
                                    .split(' ')
                                    .map((n) => n[0])
                                    .join('')}
                                </AvatarFallback>
                              </Avatar>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h3 className="font-semibold text-base">{appointment.patientName}</h3>
                                      <Badge className={cn('text-xs border', statusInfo.color)}>
                                        <StatusIcon className="h-3 w-3 mr-1" />
                                        {statusInfo.label}
                                      </Badge>
                                      {appointment.type === 'video' && (
                                        <Badge variant="outline" className="text-xs gap-1 border-primary text-primary">
                                          <Video className="h-3 w-3" />
                                          Video
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-1">{appointment.title}</p>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {hour}:{minutes.toString().padStart(2, '0')}{' '}
                                        {hour >= 12 ? 'PM' : 'AM'} • {appointment.duration} min
                                      </span>
                                      {appointment.location && (
                                        <>
                                          <span>•</span>
                                          <span className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />
                                            {appointment.location}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Notes */}
                                {appointment.notes && (
                                  <div className="p-2 rounded bg-muted/50 mb-3">
                                    <p className="text-xs text-muted-foreground">{appointment.notes}</p>
                                  </div>
                                )}

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                  {appointment.status === 'scheduled' && (
                                    <>
                                      <Button size="sm" className="gap-2">
                                        <CheckCircle className="h-3 w-3" />
                                        Confirm
                                      </Button>
                                      <Button size="sm" variant="outline" className="gap-2">
                                        <XCircle className="h-3 w-3" />
                                        Cancel
                                      </Button>
                                    </>
                                  )}
                                  {appointment.status === 'confirmed' && (
                                    <>
                                      {appointment.type === 'video' ? (
                                        <Button size="sm" className="gap-2">
                                          <Video className="h-3 w-3" />
                                          Start Video Call
                                        </Button>
                                      ) : (
                                        <Button size="sm" className="gap-2">
                                          <User className="h-3 w-3" />
                                          Start Consultation
                                        </Button>
                                      )}
                                      <Button size="sm" variant="outline" className="gap-2">
                                        <Phone className="h-3 w-3" />
                                        Call Patient
                                      </Button>
                                    </>
                                  )}
                                  {appointment.status === 'in_progress' && (
                                    <Button size="sm" variant="outline" className="gap-2">
                                      <CheckCircle className="h-3 w-3" />
                                      Complete
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
