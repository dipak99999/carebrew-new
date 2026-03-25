import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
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
  MapPin,
  Star,
  Phone,
  Navigation,
  Timer,
  Repeat,
  AlertTriangle,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Droplets,
  Thermometer,
  Sparkles,
  ArrowRight,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Play,
  Pause,
  RefreshCcw,
  Shield,
  Award,
  Zap,
  ChevronDown,
  ChevronUp,
  BellRing,
  Syringe,
  Dumbbell,
  Apple,
  ClipboardCheck,
} from 'lucide-react'
import { followUpService } from '@/services/follow-up.service'
import { toast } from 'sonner'

type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled'
type TaskStatus = 'pending' | 'completed' | 'overdue' | 'skipped'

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
  avatar?: string
  rating?: number
  distance?: string
  isLocalDoctor?: boolean
}

interface CareTask {
  id: string
  title: string
  description: string
  dueDate: string
  status: TaskStatus
  category: 'medication' | 'exercise' | 'diet' | 'checkup' | 'other'
  priority?: 'high' | 'medium' | 'low'
  reminderSet?: boolean
}

interface RecoveryMilestone {
  id: string
  title: string
  targetDate: string
  completed: boolean
  description: string
  phase: string
  icon?: string
}

interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  timeSlots: string[]
  startDate: string
  endDate?: string
  instructions: string
  refillsRemaining: number
  nextRefillDate?: string
  sideEffects?: string[]
  takenToday: boolean[]
  category: 'cardiac' | 'pain' | 'antibiotic' | 'vitamin' | 'other'
}

interface LocalDoctor {
  id: string
  name: string
  specialty: string
  hospital: string
  distance: string
  rating: number
  reviewCount: number
  avatar?: string
  isAvailable: boolean
  nextAvailable?: string
  languages: string[]
  isVerified: boolean
}

// Enhanced mock data
const mockAppointmentsData: FollowUpAppointment[] = [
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
    rating: 4.9,
    distance: '5.2 km',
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
    rating: 4.8,
    distance: '5.2 km',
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
    rating: 4.9,
  },
  {
    id: '4',
    type: 'phone',
    doctor: 'Dr. Ananya Sharma',
    specialty: 'Nutritionist',
    hospital: 'Max Healthcare',
    date: '2024-01-25',
    time: '4:00 PM',
    status: 'upcoming',
    notes: 'Diet plan review',
    rating: 4.7,
    distance: '3.1 km',
    isLocalDoctor: true,
  },
]

const mockTasksData: CareTask[] = [
  {
    id: '1',
    title: 'Take morning medications',
    description: 'Aspirin 75mg, Atorvastatin 20mg',
    dueDate: '2024-01-17T08:00:00',
    status: 'completed',
    category: 'medication',
    priority: 'high',
    reminderSet: true,
  },
  {
    id: '2',
    title: 'Blood pressure check',
    description: 'Record readings in health log',
    dueDate: '2024-01-17T09:00:00',
    status: 'pending',
    category: 'checkup',
    priority: 'high',
    reminderSet: true,
  },
  {
    id: '3',
    title: '15-minute walk',
    description: 'Light cardio exercise as per rehab plan',
    dueDate: '2024-01-17T17:00:00',
    status: 'pending',
    category: 'exercise',
    priority: 'medium',
    reminderSet: true,
  },
  {
    id: '4',
    title: 'Low-sodium dinner',
    description: 'Follow cardiac diet guidelines',
    dueDate: '2024-01-17T19:00:00',
    status: 'pending',
    category: 'diet',
    priority: 'medium',
    reminderSet: false,
  },
  {
    id: '5',
    title: 'Take evening medications',
    description: 'Metoprolol 50mg, Lisinopril 10mg',
    dueDate: '2024-01-17T20:00:00',
    status: 'pending',
    category: 'medication',
    priority: 'high',
    reminderSet: true,
  },
]

const mockMilestonesData: RecoveryMilestone[] = [
  {
    id: '1',
    title: 'Initial Recovery',
    targetDate: '2024-01-10',
    completed: true,
    description: 'Rest and wound care',
    phase: 'Phase 1',
  },
  {
    id: '2',
    title: 'Wound Healing',
    targetDate: '2024-01-20',
    completed: true,
    description: 'Surgical site healing assessment',
    phase: 'Phase 1',
  },
  {
    id: '3',
    title: 'Light Activities',
    targetDate: '2024-01-25',
    completed: false,
    description: 'Cleared for light household activities',
    phase: 'Phase 2',
  },
  {
    id: '4',
    title: 'Cardiac Rehab',
    targetDate: '2024-02-15',
    completed: false,
    description: 'Complete 12 sessions of cardiac rehabilitation',
    phase: 'Phase 2',
  },
  {
    id: '5',
    title: 'Return to Work',
    targetDate: '2024-03-01',
    completed: false,
    description: 'Cleared for desk work with restrictions',
    phase: 'Phase 3',
  },
  {
    id: '6',
    title: 'Full Recovery',
    targetDate: '2024-04-01',
    completed: false,
    description: 'Resume normal activities',
    phase: 'Phase 3',
  },
]

const mockMedications: Medication[] = [
  {
    id: '1',
    name: 'Aspirin',
    dosage: '75mg',
    frequency: 'Once daily',
    timeSlots: ['08:00'],
    startDate: '2024-01-05',
    instructions: 'Take with food',
    refillsRemaining: 3,
    nextRefillDate: '2024-02-05',
    category: 'cardiac',
    takenToday: [true],
  },
  {
    id: '2',
    name: 'Atorvastatin',
    dosage: '20mg',
    frequency: 'Once daily',
    timeSlots: ['08:00'],
    startDate: '2024-01-05',
    instructions: 'Take at bedtime for best results',
    refillsRemaining: 2,
    nextRefillDate: '2024-02-10',
    sideEffects: ['Muscle pain', 'Headache'],
    category: 'cardiac',
    takenToday: [true],
  },
  {
    id: '3',
    name: 'Metoprolol',
    dosage: '50mg',
    frequency: 'Twice daily',
    timeSlots: ['08:00', '20:00'],
    startDate: '2024-01-05',
    instructions: 'Do not stop suddenly',
    refillsRemaining: 4,
    category: 'cardiac',
    takenToday: [true, false],
  },
  {
    id: '4',
    name: 'Lisinopril',
    dosage: '10mg',
    frequency: 'Once daily',
    timeSlots: ['20:00'],
    startDate: '2024-01-05',
    instructions: 'Take at the same time each day',
    refillsRemaining: 5,
    category: 'cardiac',
    takenToday: [false],
  },
]

const mockLocalDoctors: LocalDoctor[] = [
  {
    id: '1',
    name: 'Dr. Amit Kumar',
    specialty: 'General Physician',
    hospital: 'City Clinic',
    distance: '0.8 km',
    rating: 4.6,
    reviewCount: 234,
    isAvailable: true,
    languages: ['English', 'Hindi'],
    isVerified: true,
  },
  {
    id: '2',
    name: 'Dr. Sunita Reddy',
    specialty: 'Cardiologist',
    hospital: 'Heart Care Center',
    distance: '1.2 km',
    rating: 4.8,
    reviewCount: 156,
    isAvailable: true,
    nextAvailable: 'Today, 3:00 PM',
    languages: ['English', 'Hindi', 'Telugu'],
    isVerified: true,
  },
  {
    id: '3',
    name: 'Dr. Rahul Verma',
    specialty: 'Physiotherapist',
    hospital: 'Rehab Plus',
    distance: '2.1 km',
    rating: 4.5,
    reviewCount: 89,
    isAvailable: false,
    nextAvailable: 'Tomorrow, 10:00 AM',
    languages: ['English', 'Hindi'],
    isVerified: true,
  },
]

const categoryIcons = {
  medication: Pill,
  exercise: Dumbbell,
  diet: Apple,
  checkup: ClipboardCheck,
  other: FileText,
}

const categoryColors = {
  medication: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/30' },
  exercise: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/30' },
  diet: { bg: 'bg-orange-500/10', text: 'text-orange-500', border: 'border-orange-500/30' },
  checkup: { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500/30' },
  other: { bg: 'bg-gray-500/10', text: 'text-gray-500', border: 'border-gray-500/30' },
}

const medicationCategoryColors = {
  cardiac: { bg: 'bg-red-500/10', text: 'text-red-500' },
  pain: { bg: 'bg-amber-500/10', text: 'text-amber-500' },
  antibiotic: { bg: 'bg-green-500/10', text: 'text-green-500' },
  vitamin: { bg: 'bg-blue-500/10', text: 'text-blue-500' },
  other: { bg: 'bg-gray-500/10', text: 'text-gray-500' },
}

const appointmentTypeConfig = {
  in_person: { label: 'In-Person', icon: Building2, color: 'primary', bgColor: 'bg-primary/10', textColor: 'text-primary' },
  video: { label: 'Video Call', icon: Video, color: 'info', bgColor: 'bg-blue-500/10', textColor: 'text-blue-500' },
  phone: { label: 'Phone Call', icon: Phone, color: 'secondary', bgColor: 'bg-purple-500/10', textColor: 'text-purple-500' },
}

const timeSlotIcons: Record<string, any> = {
  '06:00': Sunrise,
  '08:00': Sun,
  '12:00': Sun,
  '18:00': Sunset,
  '20:00': Moon,
  '22:00': Moon,
}

export default function FollowUpCare() {
  const [activeTab, setActiveTab] = useState('overview')
  const [appointments, setAppointments] = useState<FollowUpAppointment[]>(mockAppointmentsData)
  const [tasks, setTasks] = useState<CareTask[]>(mockTasksData)
  const [milestones] = useState<RecoveryMilestone[]>(mockMilestonesData)
  const [medications] = useState<Medication[]>(mockMedications)
  const [localDoctors] = useState<LocalDoctor[]>(mockLocalDoctors)
  const [loading, setLoading] = useState(true)
  const [showTimeline, setShowTimeline] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadFollowUpData()
  }, [])

  const loadFollowUpData = async () => {
    try {
      setLoading(true)
      const apptData = await followUpService.getAppointments()
      if (apptData && apptData.length > 0) {
        setAppointments(apptData)
      }
      setLoading(false)
    } catch (error: unknown) {
      console.error('Failed to load follow-up data:', error)
      toast.error('Failed to load follow-up care data')
      setLoading(false)
    }
  }

  const completedMilestones = milestones.filter((m) => m.completed).length
  const totalMilestones = milestones.length
  const recoveryProgress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0

  const upcomingAppointments = appointments.filter((a) => a.status === 'upcoming')
  const pendingTasks = tasks.filter((t) => t.status === 'pending')
  const completedTasksToday = tasks.filter((t) => t.status === 'completed').length
  const totalTasksToday = tasks.length

  // Calculate medication stats
  const totalMedicationDoses = medications.reduce((sum, m) => sum + m.timeSlots.length, 0)
  const takenDoses = medications.reduce((sum, m) => sum + m.takenToday.filter(Boolean).length, 0)
  const medicationAdherence = totalMedicationDoses > 0 ? (takenDoses / totalMedicationDoses) * 100 : 0

  const handleMarkTaskDone = (taskId: string) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, status: 'completed' as TaskStatus } : t
    ))
    toast.success('Task marked as complete!')
  }

  const handleSkipTask = (taskId: string) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, status: 'skipped' as TaskStatus } : t
    ))
    toast.info('Task skipped')
  }

  const getTimeSlotIcon = (time: string) => {
    const hour = parseInt(time.split(':')[0])
    if (hour >= 5 && hour < 9) return Sunrise
    if (hour >= 9 && hour < 17) return Sun
    if (hour >= 17 && hour < 20) return Sunset
    return Moon
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-500/10 via-primary/5 to-background border border-teal-500/20 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-teal-500/20">
                <Heart className="h-6 w-6 text-teal-500" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-teal-500 to-primary bg-clip-text text-transparent">
                Follow-Up Care
              </h1>
            </div>
            <p className="text-muted-foreground max-w-md">
              Track your recovery journey, manage medications, access local doctors, and stay on top of your care plan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2" asChild>
              <Link to="/follow-up/medications">
                <Pill className="h-4 w-4" />
                Medications
              </Link>
            </Button>
            <Button className="gap-2 bg-gradient-to-r from-teal-500 to-primary hover:from-teal-500/90 hover:to-primary/90">
              <Plus className="h-4 w-4" />
              Schedule Appointment
            </Button>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="relative grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-teal-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-teal-500/10">
                <TrendingUp className="h-4 w-4 text-teal-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{Math.round(recoveryProgress)}%</p>
                <p className="text-xs text-muted-foreground">Recovery</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-blue-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Calendar className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{upcomingAppointments.length}</p>
                <p className="text-xs text-muted-foreground">Appointments</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-amber-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Bell className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{completedTasksToday}/{totalTasksToday}</p>
                <p className="text-xs text-muted-foreground">Tasks Today</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-emerald-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <Pill className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{Math.round(medicationAdherence)}%</p>
                <p className="text-xs text-muted-foreground">Med Adherence</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-purple-500/30 transition-colors col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <MapPin className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{localDoctors.filter(d => d.isAvailable).length}</p>
                <p className="text-xs text-muted-foreground">Local Doctors</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recovery Timeline */}
      <div className="card-dashboard overflow-hidden">
        <div
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
          onClick={() => setShowTimeline(!showTimeline)}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-500/10">
              <Target className="h-5 w-5 text-teal-500" />
            </div>
            <div>
              <h2 className="font-semibold">Recovery Timeline</h2>
              <p className="text-sm text-muted-foreground">Cardiac Bypass Surgery - Post-op Week 2</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
              <TrendingUp className="h-3 w-3" />
              On Track
            </Badge>
            <div className="text-right mr-2">
              <p className="text-sm font-medium">{completedMilestones}/{totalMilestones} milestones</p>
              <Progress value={recoveryProgress} className="h-1.5 w-24 mt-1" />
            </div>
            {showTimeline ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
          </div>
        </div>

        {showTimeline && (
          <div className="px-4 pb-4 border-t">
            <div className="relative mt-4">
              {/* Timeline track */}
              <div className="absolute top-6 left-0 right-0 h-1 bg-muted rounded-full" />
              <div
                className="absolute top-6 left-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all"
                style={{ width: `${recoveryProgress}%` }}
              />

              {/* Milestones */}
              <div className="relative grid grid-cols-6 gap-2">
                {milestones.map((milestone, index) => (
                  <div key={milestone.id} className="flex flex-col items-center">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all z-10',
                        milestone.completed
                          ? 'bg-emerald-500 border-emerald-500/30 text-white shadow-lg shadow-emerald-500/20'
                          : index === completedMilestones
                            ? 'bg-teal-500 border-teal-500/30 text-white animate-pulse shadow-lg shadow-teal-500/20'
                            : 'bg-muted border-border text-muted-foreground'
                      )}
                    >
                      {milestone.completed ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : index === completedMilestones ? (
                        <Zap className="h-5 w-5" />
                      ) : (
                        <Target className="h-5 w-5" />
                      )}
                    </div>
                    <div className="mt-3 text-center">
                      <p className={cn(
                        "text-xs font-medium",
                        milestone.completed && "text-emerald-500"
                      )}>{milestone.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{formatDate(milestone.targetDate)}</p>
                      <Badge variant="outline" className="text-[9px] mt-1 px-1.5 py-0">
                        {milestone.phase}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50">
          <TabsTrigger value="overview" className="gap-2">
            <Activity className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="appointments" className="gap-2">
            <Calendar className="h-4 w-4" />
            Appointments
            {upcomingAppointments.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {upcomingAppointments.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="medications" className="gap-2">
            <Pill className="h-4 w-4" />
            Medications
          </TabsTrigger>
          <TabsTrigger value="tasks" className="gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Daily Tasks
            {pendingTasks.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {pendingTasks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="local-doctors" className="gap-2">
            <MapPin className="h-4 w-4" />
            Local Doctors
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Appointments & Tasks */}
            <div className="lg:col-span-2 space-y-6">
              {/* Next Appointment */}
              {upcomingAppointments[0] && (
                <div className="card-dashboard p-5 border-l-4 border-l-primary">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      Next Appointment
                    </h3>
                    <Badge className="bg-blue-500/10 text-blue-500 border-0">
                      {getRelativeTime(upcomingAppointments[0].date)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 ring-2 ring-primary/20 ring-offset-2">
                      <AvatarFallback className="bg-primary/10">
                        <User className="h-7 w-7 text-primary" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-lg">{upcomingAppointments[0].doctor}</h4>
                        {upcomingAppointments[0].rating && (
                          <div className="flex items-center gap-1 text-amber-500">
                            <Star className="h-4 w-4 fill-amber-500" />
                            <span className="text-sm font-medium">{upcomingAppointments[0].rating}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {upcomingAppointments[0].specialty} | {upcomingAppointments[0].hospital}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm flex-wrap">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-primary" />
                          {formatDate(upcomingAppointments[0].date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-primary" />
                          {upcomingAppointments[0].time}
                        </span>
                        {upcomingAppointments[0].distance && (
                          <span className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            {upcomingAppointments[0].distance}
                          </span>
                        )}
                        <Badge className={cn(
                          "gap-1",
                          appointmentTypeConfig[upcomingAppointments[0].type].bgColor,
                          appointmentTypeConfig[upcomingAppointments[0].type].textColor,
                          "border-0"
                        )}>
                          {(() => {
                            const Icon = appointmentTypeConfig[upcomingAppointments[0].type].icon
                            return <Icon className="h-3 w-3" />
                          })()}
                          {appointmentTypeConfig[upcomingAppointments[0].type].label}
                        </Badge>
                      </div>
                      {upcomingAppointments[0].notes && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          "{upcomingAppointments[0].notes}"
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    <Button variant="outline" className="flex-1 gap-2">
                      <RefreshCcw className="h-4 w-4" />
                      Reschedule
                    </Button>
                    {upcomingAppointments[0].type === 'video' ? (
                      <Button className="flex-1 gap-2 bg-gradient-to-r from-teal-500 to-primary">
                        <Video className="h-4 w-4" />
                        Join Call
                      </Button>
                    ) : upcomingAppointments[0].type === 'phone' ? (
                      <Button className="flex-1 gap-2 bg-gradient-to-r from-teal-500 to-primary">
                        <Phone className="h-4 w-4" />
                        Call Now
                      </Button>
                    ) : (
                      <Button className="flex-1 gap-2 bg-gradient-to-r from-teal-500 to-primary">
                        <Navigation className="h-4 w-4" />
                        Get Directions
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Today's Tasks */}
              <div className="card-dashboard p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    Today's Care Tasks
                  </h3>
                  <div className="flex items-center gap-2">
                    <Progress value={(completedTasksToday / totalTasksToday) * 100} className="w-24 h-2" />
                    <span className="text-sm text-muted-foreground">{completedTasksToday}/{totalTasksToday}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {tasks.slice(0, 4).map((task) => {
                    const Icon = categoryIcons[task.category]
                    const colors = categoryColors[task.category]
                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border transition-all",
                          task.status === 'completed'
                            ? 'bg-emerald-500/5 border-emerald-500/20 opacity-60'
                            : task.status === 'skipped'
                              ? 'bg-muted/30 border-muted opacity-50'
                              : `${colors.bg} ${colors.border}`
                        )}
                      >
                        <div className={cn("p-2 rounded-lg", colors.bg)}>
                          <Icon className={cn("h-4 w-4", colors.text)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={cn(
                              "font-medium",
                              task.status === 'completed' && 'line-through text-muted-foreground'
                            )}>{task.title}</p>
                            {task.priority === 'high' && task.status === 'pending' && (
                              <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                            )}
                            {task.reminderSet && task.status === 'pending' && (
                              <BellRing className="h-3.5 w-3.5 text-amber-500" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{task.description}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>
                              {new Date(task.dueDate).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                        {task.status === 'pending' && (
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-muted-foreground hover:text-foreground"
                              onClick={() => handleSkipTask(task.id)}
                            >
                              Skip
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 gap-1"
                              onClick={() => handleMarkTaskDone(task.id)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Done
                            </Button>
                          </div>
                        )}
                        {task.status === 'completed' && (
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-0">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Done
                          </Badge>
                        )}
                        {task.status === 'skipped' && (
                          <Badge variant="secondary">Skipped</Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
                <Button variant="ghost" className="w-full mt-3 gap-2" onClick={() => setActiveTab('tasks')}>
                  View All Tasks
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right Column - Medications */}
            <div className="space-y-6">
              {/* Medication Reminders */}
              <div className="card-dashboard p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Pill className="h-5 w-5 text-primary" />
                    Medication Schedule
                  </h3>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-0">
                    {takenDoses}/{totalMedicationDoses} taken
                  </Badge>
                </div>

                <div className="space-y-3">
                  {medications.map((med) => {
                    const catColors = medicationCategoryColors[med.category]
                    return (
                      <div key={med.id} className="p-3 rounded-lg border bg-muted/30">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{med.name}</h4>
                              <Badge className={cn("text-xs", catColors.bg, catColors.text, "border-0")}>
                                {med.category}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {med.timeSlots.map((time, idx) => {
                            const TimeIcon = getTimeSlotIcon(time)
                            const taken = med.takenToday[idx]
                            return (
                              <div
                                key={idx}
                                className={cn(
                                  "flex items-center gap-1.5 px-2 py-1 rounded-full text-xs",
                                  taken
                                    ? "bg-emerald-500/10 text-emerald-500"
                                    : "bg-amber-500/10 text-amber-500"
                                )}
                              >
                                <TimeIcon className="h-3 w-3" />
                                {time}
                                {taken ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <Clock className="h-3 w-3" />
                                )}
                              </div>
                            )
                          })}
                        </div>
                        {med.refillsRemaining <= 2 && (
                          <div className="mt-2 flex items-center gap-1 text-xs text-amber-500">
                            <AlertTriangle className="h-3 w-3" />
                            {med.refillsRemaining} refills remaining
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                <Button variant="outline" className="w-full mt-3 gap-2" onClick={() => setActiveTab('medications')}>
                  <Pill className="h-4 w-4" />
                  View All Medications
                </Button>
              </div>

              {/* Nearby Doctors Quick Access */}
              <div className="card-dashboard p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Nearby Doctors
                  </h3>
                </div>

                <div className="space-y-3">
                  {localDoctors.slice(0, 2).map((doctor) => (
                    <div key={doctor.id} className="flex items-center gap-3 p-3 rounded-lg border hover:border-primary/30 transition-colors cursor-pointer">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10">
                          <User className="h-4 w-4 text-primary" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-sm truncate">{doctor.name}</h4>
                          {doctor.isVerified && (
                            <Shield className="h-3.5 w-3.5 text-primary" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{doctor.specialty}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="flex items-center gap-0.5 text-xs text-amber-500">
                            <Star className="h-3 w-3 fill-amber-500" />
                            {doctor.rating}
                          </span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{doctor.distance}</span>
                        </div>
                      </div>
                      {doctor.isAvailable ? (
                        <Badge className="bg-emerald-500/10 text-emerald-500 border-0 text-xs">
                          Available
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          {doctor.nextAvailable}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>

                <Button variant="ghost" className="w-full mt-3 gap-2" onClick={() => setActiveTab('local-doctors')}>
                  Find More Doctors
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Appointments Tab */}
        <TabsContent value="appointments" className="space-y-4 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">All Appointments</h2>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Schedule New
            </Button>
          </div>

          <div className="space-y-4">
            {appointments.map((appointment) => {
              const typeConfig = appointmentTypeConfig[appointment.type]
              const TypeIcon = typeConfig.icon

              return (
                <div key={appointment.id} className={cn(
                  "card-dashboard p-4 transition-all hover:shadow-md",
                  appointment.status === 'completed' && 'opacity-60'
                )}>
                  <div className="flex items-center gap-4">
                    <Avatar className={cn("h-14 w-14 ring-2 ring-offset-2", typeConfig.textColor.replace('text-', 'ring-'))}>
                      <AvatarFallback className={typeConfig.bgColor}>
                        <User className={cn("h-6 w-6", typeConfig.textColor)} />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold">{appointment.doctor}</h3>
                        {appointment.rating && (
                          <div className="flex items-center gap-0.5 text-amber-500">
                            <Star className="h-3.5 w-3.5 fill-amber-500" />
                            <span className="text-sm">{appointment.rating}</span>
                          </div>
                        )}
                        <Badge className={cn("gap-1", typeConfig.bgColor, typeConfig.textColor, "border-0")}>
                          <TypeIcon className="h-3 w-3" />
                          {typeConfig.label}
                        </Badge>
                        {appointment.isLocalDoctor && (
                          <Badge variant="outline" className="gap-1 text-xs">
                            <MapPin className="h-3 w-3" />
                            Local
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {appointment.specialty} | {appointment.hospital}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm flex-wrap">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {formatDate(appointment.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          {appointment.time}
                        </span>
                        {appointment.distance && (
                          <span className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            {appointment.distance}
                          </span>
                        )}
                      </div>
                      {appointment.notes && (
                        <p className="text-sm text-muted-foreground mt-2 italic bg-muted/50 px-3 py-1.5 rounded">
                          {appointment.notes}
                        </p>
                      )}
                    </div>
                    {appointment.status === 'upcoming' && (
                      <div className="flex flex-col gap-2">
                        <Button variant="outline" size="sm" className="gap-1">
                          <RefreshCcw className="h-3.5 w-3.5" />
                          Reschedule
                        </Button>
                        {appointment.type === 'video' && (
                          <Button size="sm" className="gap-1 bg-gradient-to-r from-teal-500 to-primary">
                            <Video className="h-3.5 w-3.5" />
                            Join Call
                          </Button>
                        )}
                        {appointment.type === 'phone' && (
                          <Button size="sm" className="gap-1 bg-gradient-to-r from-teal-500 to-primary">
                            <Phone className="h-3.5 w-3.5" />
                            Call
                          </Button>
                        )}
                        {appointment.type === 'in_person' && (
                          <Button size="sm" className="gap-1 bg-gradient-to-r from-teal-500 to-primary">
                            <Navigation className="h-3.5 w-3.5" />
                            Directions
                          </Button>
                        )}
                      </div>
                    )}
                    {appointment.status === 'completed' && (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Completed
                      </Badge>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>

        {/* Medications Tab */}
        <TabsContent value="medications" className="space-y-4 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Medication Schedule</h2>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
                <TrendingUp className="h-3.5 w-3.5" />
                {Math.round(medicationAdherence)}% adherence today
              </Badge>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Medication
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {medications.map((med) => {
              const catColors = medicationCategoryColors[med.category]
              const allTaken = med.takenToday.every(Boolean)

              return (
                <div key={med.id} className={cn(
                  "card-dashboard p-5 transition-all",
                  allTaken && "border-emerald-500/30 bg-emerald-500/5"
                )}>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn("p-3 rounded-xl", catColors.bg)}>
                        <Pill className={cn("h-5 w-5", catColors.text)} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{med.name}</h3>
                          <Badge className={cn("text-xs", catColors.bg, catColors.text, "border-0")}>
                            {med.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</p>
                      </div>
                    </div>
                    {allTaken && (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
                        <CheckCircle className="h-3 w-3" />
                        All Taken
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">{med.instructions}</p>

                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    {med.timeSlots.map((time, idx) => {
                      const TimeIcon = getTimeSlotIcon(time)
                      const taken = med.takenToday[idx]
                      return (
                        <Button
                          key={idx}
                          variant={taken ? "secondary" : "outline"}
                          size="sm"
                          className={cn(
                            "gap-1.5",
                            taken && "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                          )}
                          disabled={taken}
                        >
                          <TimeIcon className="h-3.5 w-3.5" />
                          {time}
                          {taken && <CheckCircle className="h-3.5 w-3.5" />}
                        </Button>
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-between text-sm pt-3 border-t">
                    <div className="flex items-center gap-4">
                      {med.refillsRemaining <= 2 ? (
                        <span className="flex items-center gap-1.5 text-amber-500">
                          <AlertTriangle className="h-4 w-4" />
                          {med.refillsRemaining} refills left
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          {med.refillsRemaining} refills remaining
                        </span>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" className="gap-1">
                      <RefreshCcw className="h-3.5 w-3.5" />
                      Refill
                    </Button>
                  </div>

                  {med.sideEffects && med.sideEffects.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Possible side effects: {med.sideEffects.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </TabsContent>

        {/* Daily Tasks Tab */}
        <TabsContent value="tasks" className="space-y-4 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Daily Care Tasks</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Progress value={(completedTasksToday / totalTasksToday) * 100} className="w-32 h-2" />
                <span className="text-sm font-medium">{completedTasksToday}/{totalTasksToday} complete</span>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.map((task) => {
              const Icon = categoryIcons[task.category]
              const colors = categoryColors[task.category]
              return (
                <div key={task.id} className={cn(
                  "card-dashboard p-4 transition-all",
                  task.status === 'completed' && 'opacity-60 bg-emerald-500/5 border-emerald-500/20',
                  task.status === 'skipped' && 'opacity-50'
                )}>
                  <div className="flex items-start gap-4">
                    <div className={cn("p-3 rounded-xl", colors.bg)}>
                      <Icon className={cn("h-5 w-5", colors.text)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className={cn(
                          "font-semibold",
                          task.status === 'completed' && 'line-through text-muted-foreground'
                        )}>{task.title}</h3>
                        {task.priority === 'high' && task.status === 'pending' && (
                          <Badge className="bg-red-500/10 text-red-500 border-0 text-xs gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            High Priority
                          </Badge>
                        )}
                        {task.reminderSet && task.status === 'pending' && (
                          <Badge variant="outline" className="text-xs gap-1">
                            <BellRing className="h-3 w-3" />
                            Reminder
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{task.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {new Date(task.dueDate).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                        <Badge variant="outline" className="text-xs capitalize">
                          {task.category}
                        </Badge>
                      </div>
                    </div>
                    {task.status === 'pending' && (
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          className="gap-1"
                          onClick={() => handleMarkTaskDone(task.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground"
                          onClick={() => handleSkipTask(task.id)}
                        >
                          Skip
                        </Button>
                      </div>
                    )}
                    {task.status === 'completed' && (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Done
                      </Badge>
                    )}
                    {task.status === 'skipped' && (
                      <Badge variant="secondary" className="gap-1">
                        <XCircle className="h-3 w-3" />
                        Skipped
                      </Badge>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>

        {/* Local Doctors Tab */}
        <TabsContent value="local-doctors" className="space-y-4 mt-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Local Doctors Near You
            </h2>
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {localDoctors.map((doctor) => (
              <div key={doctor.id} className="card-dashboard p-5 hover:shadow-lg transition-all hover:border-primary/30 cursor-pointer">
                <div className="flex items-start gap-4 mb-4">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/20 ring-offset-2">
                    <AvatarFallback className="bg-primary/10">
                      <User className="h-6 w-6 text-primary" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{doctor.name}</h3>
                      {doctor.isVerified && (
                        <Shield className="h-4 w-4 text-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                    <p className="text-sm text-muted-foreground">{doctor.hospital}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-4 text-sm">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="h-4 w-4 fill-amber-500" />
                    <span className="font-medium">{doctor.rating}</span>
                    <span className="text-muted-foreground">({doctor.reviewCount})</span>
                  </div>
                  <span className="text-muted-foreground">•</span>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {doctor.distance}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {doctor.languages.map((lang, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {lang}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  {doctor.isAvailable ? (
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
                      <Sparkles className="h-3 w-3" />
                      Available Now
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {doctor.nextAvailable}
                    </Badge>
                  )}
                  <Button size="sm" className="gap-1">
                    Book Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
