import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate, formatDateTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Pill,
  Activity,
  Heart,
  Stethoscope,
  User,
  Building2,
  Video,
  FileText,
  ChevronRight,
  Bell,
  TrendingUp,
  Target,
  MessageSquare,
  Plus,
} from 'lucide-react'
import { followUpService } from '@/services/follow-up.service'
import { toast } from 'sonner'

type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled'
type TaskStatus = 'pending' | 'completed' | 'overdue'

interface FollowUpAppointment {
  id: string
  type: 'in_person' | 'video' | 'phone'
  doctor: string
  specialty: string
  hospital: string
  date: string
  time: string
  status: AppointmentStatus
  notes?: string
}

interface CareTask {
  id: string
  title: string
  description: string
  dueDate: string
  status: TaskStatus
  category: 'medication' | 'exercise' | 'diet' | 'checkup' | 'other'
}

interface RecoveryMilestone {
  id: string
  title: string
  targetDate: string
  completed: boolean
  description: string
}

const mockAppointments: FollowUpAppointment[] = [
  {
    id: '1',
    type: 'video',
    doctor: 'Dr. Rajesh Patel',
    specialty: 'Cardiologist',
    hospital: 'Apollo Hospital',
    date: '2024-01-20',
    time: '10:00 AM',
    status: 'upcoming',
    notes: 'Post-surgery follow-up consultation',
  },
  {
    id: '2',
    type: 'in_person',
    doctor: 'Dr. Priya Singh',
    specialty: 'Physiotherapist',
    hospital: 'Apollo Hospital',
    date: '2024-01-22',
    time: '2:30 PM',
    status: 'upcoming',
    notes: 'Rehabilitation session #3',
  },
  {
    id: '3',
    type: 'video',
    doctor: 'Dr. Rajesh Patel',
    specialty: 'Cardiologist',
    hospital: 'Apollo Hospital',
    date: '2024-01-10',
    time: '11:00 AM',
    status: 'completed',
  },
]

const mockTasks: CareTask[] = [
  {
    id: '1',
    title: 'Take morning medications',
    description: 'Aspirin 75mg, Atorvastatin 20mg',
    dueDate: '2024-01-17T08:00:00',
    status: 'pending',
    category: 'medication',
  },
  {
    id: '2',
    title: 'Blood pressure check',
    description: 'Record readings in health log',
    dueDate: '2024-01-17T09:00:00',
    status: 'pending',
    category: 'checkup',
  },
  {
    id: '3',
    title: '15-minute walk',
    description: 'Light cardio exercise as per rehab plan',
    dueDate: '2024-01-17T17:00:00',
    status: 'pending',
    category: 'exercise',
  },
  {
    id: '4',
    title: 'Low-sodium dinner',
    description: 'Follow cardiac diet guidelines',
    dueDate: '2024-01-17T19:00:00',
    status: 'pending',
    category: 'diet',
  },
]

const mockMilestones: RecoveryMilestone[] = [
  {
    id: '1',
    title: 'Wound healing check',
    targetDate: '2024-01-20',
    completed: true,
    description: 'Surgical site healing assessment',
  },
  {
    id: '2',
    title: 'Resume light activities',
    targetDate: '2024-01-25',
    completed: false,
    description: 'Cleared for light household activities',
  },
  {
    id: '3',
    title: 'Cardiac rehab completion',
    targetDate: '2024-02-15',
    completed: false,
    description: 'Complete 12 sessions of cardiac rehabilitation',
  },
  {
    id: '4',
    title: 'Return to work',
    targetDate: '2024-03-01',
    completed: false,
    description: 'Cleared for desk work with restrictions',
  },
]

const categoryIcons = {
  medication: Pill,
  exercise: Activity,
  diet: Heart,
  checkup: Stethoscope,
  other: FileText,
}

const appointmentTypeConfig = {
  in_person: { label: 'In-Person', icon: Building2, color: 'primary' },
  video: { label: 'Video Call', icon: Video, color: 'info' },
  phone: { label: 'Phone Call', icon: MessageSquare, color: 'secondary' },
}

export default function FollowUpCare() {
  const [activeTab, setActiveTab] = useState('overview')
  const [appointments, setAppointments] = useState<FollowUpAppointment[]>([])
  const [tasks, setTasks] = useState<CareTask[]>([])
  const [milestones, setMilestones] = useState<RecoveryMilestone[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFollowUpData()
  }, [])

  const loadFollowUpData = async () => {
    try {
      setLoading(true)
      const apptData = await followUpService.getAppointments()
      setAppointments(apptData)
      // TODO: Load tasks and milestones when backend supports
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load follow-up data:', error)
      toast.error('Failed to load follow-up care data')
      setLoading(false)
    }
  }

  const mockMilestones = milestones
  const mockTasks = tasks
  const mockAppointments = appointments

  const completedMilestones = milestones.filter((m) => m.completed).length
  const totalMilestones = milestones.length
  const recoveryProgress = (completedMilestones / totalMilestones) * 100

  const upcomingAppointments = mockAppointments.filter((a) => a.status === 'upcoming')
  const pendingTasks = mockTasks.filter((t) => t.status === 'pending')

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Follow-Up Care</h1>
          <p className="text-muted-foreground">Track your recovery and upcoming appointments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/follow-up/medications">
              <Pill className="h-4 w-4 mr-2" />
              Medications
            </Link>
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Appointment
          </Button>
        </div>
      </div>

      {/* Recovery Progress */}
      <div className="card-dashboard p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">Recovery Progress</h2>
            <p className="text-sm text-muted-foreground">Cardiac Bypass Surgery - Post-op Week 2</p>
          </div>
          <Badge variant="success" className="gap-1">
            <TrendingUp className="h-3 w-3" />
            On Track
          </Badge>
        </div>
        <div className="mb-2">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">
              {completedMilestones} of {totalMilestones} milestones
            </span>
          </div>
          <Progress value={recoveryProgress} className="h-3" />
        </div>
        <div className="grid grid-cols-4 gap-4 mt-4">
          {mockMilestones.map((milestone) => (
            <div
              key={milestone.id}
              className={cn(
                'p-3 rounded-lg border text-center',
                milestone.completed
                  ? 'border-success/30 bg-success/5'
                  : 'border-border bg-muted/30'
              )}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center',
                  milestone.completed ? 'bg-success text-white' : 'bg-muted'
                )}
              >
                {milestone.completed ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <Target className="h-4 w-4" />
                )}
              </div>
              <p className="text-xs font-medium truncate">{milestone.title}</p>
              <p className="text-[10px] text-muted-foreground">{formatDate(milestone.targetDate)}</p>
            </div>
          ))}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="appointments">
            Appointments
            {upcomingAppointments.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                {upcomingAppointments.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="tasks">
            Daily Tasks
            {pendingTasks.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                {pendingTasks.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card-stats p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{upcomingAppointments.length}</p>
                  <p className="text-sm text-muted-foreground">Upcoming Appointments</p>
                </div>
              </div>
            </div>
            <div className="card-stats p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning/10">
                  <Bell className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{pendingTasks.length}</p>
                  <p className="text-sm text-muted-foreground">Tasks Today</p>
                </div>
              </div>
            </div>
            <div className="card-stats p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <Pill className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">3</p>
                  <p className="text-sm text-muted-foreground">Active Medications</p>
                </div>
              </div>
            </div>
          </div>

          {/* Next Appointment */}
          {upcomingAppointments[0] && (
            <div className="card-dashboard p-6">
              <h3 className="font-semibold mb-4">Next Appointment</h3>
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarFallback>
                    <User className="h-6 w-6" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-medium">{upcomingAppointments[0].doctor}</h4>
                  <p className="text-sm text-muted-foreground">
                    {upcomingAppointments[0].specialty} | {upcomingAppointments[0].hospital}
                  </p>
                  <div className="flex items-center gap-4 mt-1 text-sm">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-primary" />
                      {formatDate(upcomingAppointments[0].date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-primary" />
                      {upcomingAppointments[0].time}
                    </span>
                    <Badge variant="info" className="gap-1">
                      {appointmentTypeConfig[upcomingAppointments[0].type].icon && (
                        <Video className="h-3 w-3" />
                      )}
                      {appointmentTypeConfig[upcomingAppointments[0].type].label}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">Reschedule</Button>
                  <Button>Join Call</Button>
                </div>
              </div>
            </div>
          )}

          {/* Today's Tasks */}
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Today's Tasks</h3>
              <Button variant="ghost" size="sm">
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="space-y-3">
              {mockTasks.slice(0, 3).map((task) => {
                const Icon = categoryIcons[task.category]
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-muted-foreground">{task.description}</p>
                    </div>
                    <Button variant="outline" size="sm">
                      Mark Done
                    </Button>
                  </div>
                )
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-4 mt-6">
          {mockAppointments.map((appointment) => {
            const typeConfig = appointmentTypeConfig[appointment.type]
            const TypeIcon = typeConfig.icon

            return (
              <div key={appointment.id} className="card-dashboard p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{appointment.doctor}</h3>
                      <Badge
                        variant={appointment.status === 'completed' ? 'secondary' : 'default'}
                        className="gap-1"
                      >
                        <TypeIcon className="h-3 w-3" />
                        {typeConfig.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {appointment.specialty} | {appointment.hospital}
                    </p>
                    <div className="flex items-center gap-4 mt-1 text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(appointment.date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {appointment.time}
                      </span>
                    </div>
                    {appointment.notes && (
                      <p className="text-sm text-muted-foreground mt-2">{appointment.notes}</p>
                    )}
                  </div>
                  {appointment.status === 'upcoming' && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Reschedule
                      </Button>
                      {appointment.type === 'video' && <Button size="sm">Join Call</Button>}
                    </div>
                  )}
                  {appointment.status === 'completed' && (
                    <Badge variant="success" className="gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Completed
                    </Badge>
                  )}
                </div>
              </div>
            )
          })}
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4 mt-6">
          {mockTasks.map((task) => {
            const Icon = categoryIcons[task.category]
            return (
              <div key={task.id} className="card-dashboard p-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{task.title}</h3>
                    <p className="text-sm text-muted-foreground">{task.description}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        Due: {new Date(task.dueDate).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline">Mark Done</Button>
                </div>
              </div>
            )
          })}
        </TabsContent>
      </Tabs>
    </div>
  )
}
