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
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { useAppointments, useConfirmAppointment, useCancelAppointment, useStartAppointment, useCompleteAppointment } from '@/hooks/useAppointments'
import { toast } from 'sonner'

const statusConfig: Record<string, { label: string; color: string }> = {
  scheduled: { label: 'Scheduled', color: 'info' },
  confirmed: { label: 'Confirmed', color: 'success' },
  in_progress: { label: 'In Progress', color: 'warning' },
  completed: { label: 'Completed', color: 'secondary' },
  cancelled: { label: 'Cancelled', color: 'destructive' },
  no_show: { label: 'No Show', color: 'destructive' },
}

export default function Schedule() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [activeTab, setActiveTab] = useState('day')

  // Calculate date range based on view
  const getDateRange = () => {
    const start = new Date(selectedDate)
    const end = new Date(selectedDate)

    if (activeTab === 'week') {
      const dayOfWeek = start.getDay()
      start.setDate(start.getDate() - dayOfWeek)
      end.setDate(end.getDate() + (6 - dayOfWeek))
    }

    start.setHours(0, 0, 0, 0)
    end.setHours(23, 59, 59, 999)

    return {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    }
  }

  const { startDate, endDate } = getDateRange()

  // Fetch appointments
  const { data: appointmentsData, isLoading, error } = useAppointments({
    startDate,
    endDate,
    limit: 100,
  })
  const appointments = (() => { const d = appointmentsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  // Mutations
  const confirmMutation = useConfirmAppointment()
  const cancelMutation = useCancelAppointment()
  const startMutation = useStartAppointment()
  const completeMutation = useCompleteAppointment()

  const handleConfirm = async (id: string) => {
    try {
      await confirmMutation.mutateAsync(id)
      toast.success('Appointment confirmed')
    } catch (error) {
      toast.error('Failed to confirm appointment')
    }
  }

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync({ id, reason: 'Cancelled by doctor' })
      toast.success('Appointment cancelled')
    } catch (error) {
      toast.error('Failed to cancel appointment')
    }
  }

  const handleStart = async (id: string) => {
    try {
      await startMutation.mutateAsync(id)
      toast.success('Appointment started')
    } catch (error) {
      toast.error('Failed to start appointment')
    }
  }

  const handleComplete = async (id: string) => {
    try {
      await completeMutation.mutateAsync({ id, notes: '' })
      toast.success('Appointment completed')
    } catch (error) {
      toast.error('Failed to complete appointment')
    }
  }

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate)
    if (activeTab === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1))
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    }
    setSelectedDate(newDate)
  }

  const goToToday = () => {
    setSelectedDate(new Date())
  }

  // Group appointments by hour for day view
  const groupedByHour = appointments.reduce((acc: any, apt: any) => {
    const hour = new Date(apt.scheduledAt).getHours()
    if (!acc[hour]) acc[hour] = []
    acc[hour].push(apt)
    return acc
  }, {})

  // Generate time slots (8am - 8pm)
  const timeSlots = Array.from({ length: 13 }, (_, i) => i + 8)

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to load schedule</h3>
        <p className="text-muted-foreground mb-4">Please try again later</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    )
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
          <Button variant="outline" asChild>
            <a href="/settings">
              <Settings className="h-4 w-4 mr-2" />
              Availability
            </a>
          </Button>
        </div>
      </div>

      {/* Calendar Navigation */}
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
            {activeTab === 'day'
              ? formatDate(selectedDate.toISOString())
              : `Week of ${formatDate(new Date(selectedDate.setDate(selectedDate.getDate() - selectedDate.getDay())).toISOString())}`
            }
          </h2>
          <Button variant="ghost" size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Calendar className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{appointments.length}</p>
              <p className="text-sm text-muted-foreground">Total Appointments</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {appointments.filter((a: any) => a.status === 'scheduled').length}
              </p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {appointments.filter((a: any) => a.status === 'confirmed').length}
              </p>
              <p className="text-sm text-muted-foreground">Confirmed</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Video className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {appointments.filter((a: any) => a.isVideoCall).length}
              </p>
              <p className="text-sm text-muted-foreground">Video Calls</p>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="card-dashboard">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-16 text-center">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No appointments</h3>
            <p className="text-muted-foreground">No appointments scheduled for this {activeTab}</p>
          </div>
        ) : (
          <div className="divide-y">
            {timeSlots.map((hour) => (
              <div key={hour} className="flex">
                <div className="w-20 py-4 px-4 text-sm text-muted-foreground shrink-0 border-r">
                  {hour === 12 ? '12:00 PM' : hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`}
                </div>
                <div className="flex-1 min-h-[80px] p-2">
                  {groupedByHour[hour]?.map((appointment: any) => {
                    const status = statusConfig[appointment.status] || statusConfig.scheduled
                    return (
                      <div
                        key={appointment.id}
                        className={cn(
                          'p-3 rounded-lg mb-2 border',
                          appointment.isVideoCall ? 'bg-primary/5 border-primary/20' : 'bg-muted/50'
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>
                                {appointment.patientInfo?.patientName?.split(' ').map((n: string) => n[0]).join('') || 'PT'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium">
                                  {appointment.patientInfo?.patientName || 'Patient'}
                                </h3>
                                <Badge variant={status.color as any}>
                                  {status.label}
                                </Badge>
                                {appointment.isVideoCall && (
                                  <Badge variant="info" className="gap-1">
                                    <Video className="h-3 w-3" />
                                    Video
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {appointment.reasonForVisit || appointment.title || 'Consultation'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatTime(appointment.scheduledAt)} - {appointment.duration} min
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {appointment.status === 'scheduled' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleConfirm(appointment.id)}
                                  disabled={confirmMutation.isPending}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive"
                                  onClick={() => handleCancel(appointment.id)}
                                  disabled={cancelMutation.isPending}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {appointment.status === 'confirmed' && (
                              <Button
                                size="sm"
                                onClick={() => handleStart(appointment.id)}
                                disabled={startMutation.isPending}
                              >
                                {appointment.isVideoCall ? (
                                  <>
                                    <Video className="h-4 w-4 mr-1" />
                                    Start Call
                                  </>
                                ) : (
                                  <>
                                    <User className="h-4 w-4 mr-1" />
                                    Start
                                  </>
                                )}
                              </Button>
                            )}
                            {appointment.status === 'in_progress' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleComplete(appointment.id)}
                                disabled={completeMutation.isPending}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
