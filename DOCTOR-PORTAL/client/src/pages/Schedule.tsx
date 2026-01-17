import { useState } from 'react'
import { cn, formatDate, formatTime } from '@/lib/utils'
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
} from 'lucide-react'

interface Appointment {
  id: string
  patientName: string
  type: 'video' | 'in_person'
  date: string
  time: string
  duration: number
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
}

const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientName: 'John Smith',
    type: 'video',
    date: '2024-01-17',
    time: '10:00',
    duration: 30,
    status: 'scheduled',
    notes: 'Post-surgery follow-up',
  },
  {
    id: '2',
    patientName: 'Sarah Johnson',
    type: 'in_person',
    date: '2024-01-17',
    time: '11:30',
    duration: 45,
    status: 'scheduled',
    notes: 'Initial consultation',
  },
  {
    id: '3',
    patientName: 'Michael Chen',
    type: 'video',
    date: '2024-01-17',
    time: '14:00',
    duration: 30,
    status: 'scheduled',
    notes: 'Treatment plan review',
  },
  {
    id: '4',
    patientName: 'Emma Wilson',
    type: 'video',
    date: '2024-01-18',
    time: '09:00',
    duration: 30,
    status: 'scheduled',
  },
  {
    id: '5',
    patientName: 'David Brown',
    type: 'in_person',
    date: '2024-01-18',
    time: '15:00',
    duration: 60,
    status: 'scheduled',
  },
]

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00',
]

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Schedule() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [view, setView] = useState<'day' | 'week'>('day')

  const todayAppointments = mockAppointments.filter(
    (apt) => apt.date === selectedDate.toISOString().split('T')[0]
  )

  const statusConfig = {
    scheduled: { label: 'Scheduled', color: 'info' },
    completed: { label: 'Completed', color: 'success' },
    cancelled: { label: 'Cancelled', color: 'destructive' },
    no_show: { label: 'No Show', color: 'warning' },
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Schedule</h1>
          <p className="text-muted-foreground">Manage your appointments and availability</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Availability
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Appointment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{todayAppointments.length}</p>
              <p className="text-sm text-muted-foreground">Today</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Video className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockAppointments.filter((a) => a.type === 'video').length}
              </p>
              <p className="text-sm text-muted-foreground">Video Calls</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <User className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockAppointments.filter((a) => a.type === 'in_person').length}
              </p>
              <p className="text-sm text-muted-foreground">In-Person</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockAppointments.length}</p>
              <p className="text-sm text-muted-foreground">This Week</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <div className="lg:col-span-2">
          <div className="card-dashboard p-6">
            {/* Date Navigation */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon">
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <h2 className="text-lg font-semibold">
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </h2>
                <Button variant="ghost" size="icon">
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={view === 'day' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setView('day')}
                >
                  Day
                </Button>
                <Button
                  variant={view === 'week' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setView('week')}
                >
                  Week
                </Button>
              </div>
            </div>

            {/* Time Slots */}
            <div className="space-y-2">
              {timeSlots.map((time) => {
                const appointment = todayAppointments.find((a) => a.time === time)
                return (
                  <div
                    key={time}
                    className={cn(
                      'flex items-center gap-4 p-3 rounded-lg border transition-colors',
                      appointment ? 'bg-primary/5 border-primary/30' : 'border-border hover:bg-muted/50'
                    )}
                  >
                    <span className="w-16 text-sm font-medium text-muted-foreground">{time}</span>
                    {appointment ? (
                      <div className="flex-1 flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {appointment.patientName.split(' ').map((n) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{appointment.patientName}</span>
                            <Badge variant={appointment.type === 'video' ? 'info' : 'secondary'}>
                              {appointment.type === 'video' ? 'Video' : 'In-Person'}
                            </Badge>
                          </div>
                          {appointment.notes && (
                            <p className="text-xs text-muted-foreground">{appointment.notes}</p>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground">{appointment.duration} min</span>
                        {appointment.type === 'video' && (
                          <Button size="sm">Join Call</Button>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 text-sm text-muted-foreground">Available</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Mini Calendar */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">January 2024</h3>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {weekDays.map((day) => (
                <div key={day} className="p-2 text-muted-foreground font-medium">
                  {day}
                </div>
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <button
                  key={day}
                  className={cn(
                    'p-2 rounded-lg hover:bg-muted transition-colors',
                    day === 17 && 'bg-primary text-white hover:bg-primary'
                  )}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Upcoming Appointments</h3>
            <div className="space-y-3">
              {mockAppointments.slice(0, 4).map((apt) => (
                <div key={apt.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    {apt.type === 'video' ? (
                      <Video className="h-4 w-4 text-primary" />
                    ) : (
                      <User className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{apt.patientName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(apt.date)} at {apt.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Availability Settings */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Your Availability</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monday - Friday</span>
                <span>9:00 AM - 5:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Saturday</span>
                <span>9:00 AM - 1:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sunday</span>
                <span className="text-muted-foreground">Closed</span>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" size="sm">
              Edit Availability
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
