import { Link } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  ChevronRight,
  Building2
} from 'lucide-react'

interface Appointment {
  id: string
  type: 'video' | 'in-person'
  doctorName: string
  doctorAvatar?: string
  specialty: string
  hospital: string
  date: string
  time: string
  purpose: string
}

interface UpcomingAppointmentsProps {
  appointments: Appointment[]
}

export function UpcomingAppointments({ appointments }: UpcomingAppointmentsProps) {
  return (
    <div className="card-dashboard p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Upcoming Appointments</h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/follow-up" className="text-primary">
            View All <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
            <Calendar className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">No upcoming appointments</p>
          <Button asChild>
            <Link to="/find-care">Schedule Appointment</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="p-4 rounded-xl border border-border/50 bg-card hover:border-primary/20 transition-colors"
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={appointment.doctorAvatar} />
                  <AvatarFallback>
                    {appointment.doctorName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{appointment.doctorName}</h3>
                      <p className="text-sm text-muted-foreground">{appointment.specialty}</p>
                    </div>
                    <Badge variant={appointment.type === 'video' ? 'info' : 'secondary'} className="gap-1">
                      {appointment.type === 'video' ? (
                        <Video className="h-3 w-3" />
                      ) : (
                        <MapPin className="h-3 w-3" />
                      )}
                      {appointment.type === 'video' ? 'Video' : 'In-Person'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(appointment.date)}
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {appointment.time}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5" />
                    {appointment.hospital}
                  </div>

                  <p className="text-xs text-muted-foreground mt-2 bg-muted/50 px-2 py-1 rounded inline-block">
                    {appointment.purpose}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
                {appointment.type === 'video' ? (
                  <Button variant="default" size="sm" className="flex-1 gap-1">
                    <Video className="h-4 w-4" />
                    Join Call
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" className="flex-1">
                    Get Directions
                  </Button>
                )}
                <Button variant="ghost" size="sm">
                  Reschedule
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
