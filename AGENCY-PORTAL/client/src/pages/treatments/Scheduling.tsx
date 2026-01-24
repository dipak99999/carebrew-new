import { useState } from 'react'
import {
  Calendar as CalendarIcon,
  List,
  Grid3X3,
  Clock,
  User,
  Building2,
  MapPin,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Send,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  Stethoscope,
  Plane,
  FileText,
  CreditCard
} from 'lucide-react'
import { useTreatments } from '@/hooks/useTreatments'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'

// Types
type ScheduleStatus = 'confirmed' | 'pending_confirmation' | 'rescheduled' | 'completed' | 'cancelled'

interface ChecklistItem {
  id: string
  label: string
  completed: boolean
  required: boolean
}

interface ScheduledTreatment {
  id: string
  patient: {
    id: string
    name: string
    country: string
    phone: string
    email: string
  }
  hospital: string
  hospitalAddress: string
  procedure: string
  procedureCategory: string
  doctor: string
  date: string
  time: string
  status: ScheduleStatus
  duration: string
  preOpDate: string | null
  admissionDate: string
  dischargeDate: string
  cost: number
  currency: string
  notes: string
  checklist: ChecklistItem[]
}

// Mock Data
const mockScheduledTreatments: ScheduledTreatment[] = [
  {
    id: 'SCH-001',
    patient: {
      id: 'PAT-003',
      name: 'Omar Farouk',
      country: 'Saudi Arabia',
      phone: '+966 55 987 6543',
      email: 'omar.farouk@email.com'
    },
    hospital: 'Max Super Speciality Hospital',
    hospitalAddress: 'Saket, New Delhi, India',
    procedure: 'Dental Implants (Full Mouth)',
    procedureCategory: 'Dental',
    doctor: 'Dr. Priya Mehta',
    date: '2025-01-25',
    time: '09:00 AM',
    status: 'confirmed',
    duration: '4-5 hours',
    preOpDate: '2025-01-24',
    admissionDate: '2025-01-25',
    dischargeDate: '2025-01-25',
    cost: 7200,
    currency: 'USD',
    notes: 'First stage of implant procedure. Patient arriving Jan 23.',
    checklist: [
      { id: '1', label: 'Visa confirmed', completed: true, required: true },
      { id: '2', label: 'Flight tickets booked', completed: true, required: true },
      { id: '3', label: 'Hotel accommodation arranged', completed: true, required: true },
      { id: '4', label: 'Airport pickup scheduled', completed: true, required: true },
      { id: '5', label: 'Medical reports sent to hospital', completed: true, required: true },
      { id: '6', label: 'Pre-operative instructions shared', completed: true, required: true },
      { id: '7', label: 'Payment advance received', completed: false, required: true },
      { id: '8', label: 'Insurance pre-authorization', completed: false, required: false }
    ]
  },
  {
    id: 'SCH-002',
    patient: {
      id: 'PAT-007',
      name: 'Youssef Kamal',
      country: 'Kuwait',
      phone: '+965 99 876 5432',
      email: 'youssef.kamal@email.com'
    },
    hospital: 'Apollo Hospitals Chennai',
    hospitalAddress: 'Greams Road, Chennai, India',
    procedure: 'Angioplasty with Drug-Eluting Stent',
    procedureCategory: 'Cardiac',
    doctor: 'Dr. Venkat Rao',
    date: '2025-01-28',
    time: '07:30 AM',
    status: 'confirmed',
    duration: '2-3 hours',
    preOpDate: '2025-01-27',
    admissionDate: '2025-01-27',
    dischargeDate: '2025-01-29',
    cost: 6000,
    currency: 'USD',
    notes: 'Single vessel disease. Fasting required from midnight.',
    checklist: [
      { id: '1', label: 'Visa confirmed', completed: true, required: true },
      { id: '2', label: 'Flight tickets booked', completed: true, required: true },
      { id: '3', label: 'Hotel accommodation arranged', completed: true, required: true },
      { id: '4', label: 'Airport pickup scheduled', completed: false, required: true },
      { id: '5', label: 'Medical reports sent to hospital', completed: true, required: true },
      { id: '6', label: 'Pre-operative instructions shared', completed: true, required: true },
      { id: '7', label: 'Payment advance received', completed: true, required: true },
      { id: '8', label: 'Companion travel arranged', completed: true, required: true }
    ]
  },
  {
    id: 'SCH-003',
    patient: {
      id: 'PAT-001',
      name: 'Ahmed Al-Rashid',
      country: 'UAE',
      phone: '+971 50 123 4567',
      email: 'ahmed.rashid@email.com'
    },
    hospital: 'Apollo Hospitals Chennai',
    hospitalAddress: 'Greams Road, Chennai, India',
    procedure: 'Coronary Artery Bypass Grafting (CABG)',
    procedureCategory: 'Cardiac',
    doctor: 'Dr. Rajesh Kumar',
    date: '2025-02-05',
    time: '08:00 AM',
    status: 'pending_confirmation',
    duration: '5-6 hours',
    preOpDate: '2025-02-03',
    admissionDate: '2025-02-03',
    dischargeDate: '2025-02-12',
    cost: 18500,
    currency: 'USD',
    notes: 'Triple bypass surgery. Extended ICU stay expected.',
    checklist: [
      { id: '1', label: 'Visa confirmed', completed: true, required: true },
      { id: '2', label: 'Flight tickets booked', completed: false, required: true },
      { id: '3', label: 'Hotel accommodation arranged', completed: false, required: true },
      { id: '4', label: 'Airport pickup scheduled', completed: false, required: true },
      { id: '5', label: 'Medical reports sent to hospital', completed: true, required: true },
      { id: '6', label: 'Pre-operative instructions shared', completed: false, required: true },
      { id: '7', label: 'Payment advance received', completed: false, required: true },
      { id: '8', label: 'Family accommodation arranged', completed: false, required: true }
    ]
  },
  {
    id: 'SCH-004',
    patient: {
      id: 'PAT-006',
      name: 'Amira Saleh',
      country: 'Egypt',
      phone: '+20 10 234 5678',
      email: 'amira.saleh@email.com'
    },
    hospital: 'Manipal Hospitals Bangalore',
    hospitalAddress: 'HAL Airport Road, Bangalore, India',
    procedure: 'ACL Reconstruction',
    procedureCategory: 'Orthopedic',
    doctor: 'Dr. Arun Krishnan',
    date: '2025-02-10',
    time: '10:00 AM',
    status: 'pending_confirmation',
    duration: '2-3 hours',
    preOpDate: '2025-02-09',
    admissionDate: '2025-02-09',
    dischargeDate: '2025-02-11',
    cost: 5500,
    currency: 'USD',
    notes: 'Sports injury. Physiotherapy plan to be discussed post-surgery.',
    checklist: [
      { id: '1', label: 'Visa confirmed', completed: false, required: true },
      { id: '2', label: 'Flight tickets booked', completed: false, required: true },
      { id: '3', label: 'Hotel accommodation arranged', completed: false, required: true },
      { id: '4', label: 'Airport pickup scheduled', completed: false, required: true },
      { id: '5', label: 'Medical reports sent to hospital', completed: true, required: true },
      { id: '6', label: 'Pre-operative instructions shared', completed: false, required: true },
      { id: '7', label: 'Payment advance received', completed: false, required: true },
      { id: '8', label: 'MRI scans uploaded', completed: true, required: true }
    ]
  },
  {
    id: 'SCH-005',
    patient: {
      id: 'PAT-009',
      name: 'Hassan Ali',
      country: 'Iraq',
      phone: '+964 750 123 4567',
      email: 'hassan.ali@email.com'
    },
    hospital: 'Narayana Health City',
    hospitalAddress: 'Bommasandra, Bangalore, India',
    procedure: 'Mitral Valve Replacement',
    procedureCategory: 'Cardiac',
    doctor: 'Dr. Devi Shetty',
    date: '2025-01-20',
    time: '07:00 AM',
    status: 'completed',
    duration: '4-5 hours',
    preOpDate: '2025-01-18',
    admissionDate: '2025-01-18',
    dischargeDate: '2025-01-27',
    cost: 12000,
    currency: 'USD',
    notes: 'Surgery completed successfully. Patient in recovery.',
    checklist: [
      { id: '1', label: 'Visa confirmed', completed: true, required: true },
      { id: '2', label: 'Flight tickets booked', completed: true, required: true },
      { id: '3', label: 'Hotel accommodation arranged', completed: true, required: true },
      { id: '4', label: 'Airport pickup scheduled', completed: true, required: true },
      { id: '5', label: 'Medical reports sent to hospital', completed: true, required: true },
      { id: '6', label: 'Pre-operative instructions shared', completed: true, required: true },
      { id: '7', label: 'Payment advance received', completed: true, required: true },
      { id: '8', label: 'Post-op follow-up scheduled', completed: true, required: true }
    ]
  },
  {
    id: 'SCH-006',
    patient: {
      id: 'PAT-010',
      name: 'Mariam Khalil',
      country: 'Lebanon',
      phone: '+961 3 456 789',
      email: 'mariam.khalil@email.com'
    },
    hospital: 'Fortis Memorial Research',
    hospitalAddress: 'Sector 44, Gurugram, India',
    procedure: 'Total Knee Replacement',
    procedureCategory: 'Orthopedic',
    doctor: 'Dr. Ashok Rajgopal',
    date: '2025-01-22',
    time: '09:30 AM',
    status: 'rescheduled',
    duration: '2-3 hours',
    preOpDate: '2025-01-28',
    admissionDate: '2025-01-28',
    dischargeDate: '2025-01-31',
    cost: 9500,
    currency: 'USD',
    notes: 'Rescheduled due to visa delay. New dates confirmed.',
    checklist: [
      { id: '1', label: 'Visa confirmed', completed: true, required: true },
      { id: '2', label: 'Flight tickets booked', completed: false, required: true },
      { id: '3', label: 'Hotel accommodation arranged', completed: false, required: true },
      { id: '4', label: 'Airport pickup scheduled', completed: false, required: true },
      { id: '5', label: 'Medical reports sent to hospital', completed: true, required: true },
      { id: '6', label: 'Pre-operative instructions shared', completed: true, required: true },
      { id: '7', label: 'Payment advance received', completed: true, required: true },
      { id: '8', label: 'Physiotherapy plan prepared', completed: true, required: false }
    ]
  }
]

const getStatusBadge = (status: ScheduleStatus) => {
  const config: Record<ScheduleStatus, { variant: 'default' | 'secondary' | 'success' | 'destructive' | 'warning'; icon: React.ReactNode; label: string }> = {
    confirmed: { variant: 'success', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Confirmed' },
    pending_confirmation: { variant: 'warning', icon: <Clock className="h-3 w-3" />, label: 'Pending Confirmation' },
    rescheduled: { variant: 'secondary', icon: <RotateCcw className="h-3 w-3" />, label: 'Rescheduled' },
    completed: { variant: 'default', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Completed' },
    cancelled: { variant: 'destructive', icon: <AlertCircle className="h-3 w-3" />, label: 'Cancelled' }
  }

  const { variant, icon, label } = config[status]

  return (
    <Badge variant={variant} className="flex items-center gap-1">
      {icon}
      {label}
    </Badge>
  )
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount)
}

const getChecklistProgress = (checklist: ChecklistItem[]) => {
  const completed = checklist.filter(item => item.completed).length
  const total = checklist.length
  return { completed, total, percentage: Math.round((completed / total) * 100) }
}

const getDaysUntil = (dateString: string) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateString)
  target.setHours(0, 0, 0, 0)
  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

// Calendar helper functions
const getMonthDays = (year: number, month: number) => {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDay = firstDay.getDay()

  const days: (number | null)[] = []

  // Add empty slots for days before the first day of the month
  for (let i = 0; i < startingDay; i++) {
    days.push(null)
  }

  // Add all days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  return days
}

const getMonthName = (month: number) => {
  return new Date(2025, month).toLocaleDateString('en-US', { month: 'long' })
}

export default function Scheduling() {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('list')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedTreatment, setSelectedTreatment] = useState<ScheduledTreatment | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false)
  const [confirmationDialogOpen, setConfirmationDialogOpen] = useState(false)
  const [checklistDialogOpen, setChecklistDialogOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(0) // January
  const [currentYear, setCurrentYear] = useState(2025)

  // Fetch scheduled treatments from API
  const { data: treatmentsData, isLoading, isError } = useTreatments({ scheduled: true })
  const scheduledTreatments = (treatmentsData?.data || mockScheduledTreatments) as ScheduledTreatment[]

  const filteredTreatments = scheduledTreatments.filter((treatment) => {
    const matchesStatus = statusFilter === 'all' || treatment.status === statusFilter
    return matchesStatus
  })

  const treatmentsForDate = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return scheduledTreatments.filter(t => t.date === dateStr)
  }

  const handleViewDetails = (treatment: ScheduledTreatment) => {
    setSelectedTreatment(treatment)
    setDetailsDialogOpen(true)
  }

  const handleReschedule = (treatment: ScheduledTreatment) => {
    setSelectedTreatment(treatment)
    setRescheduleDialogOpen(true)
  }

  const handleSendConfirmation = (treatment: ScheduledTreatment) => {
    setSelectedTreatment(treatment)
    setConfirmationDialogOpen(true)
  }

  const handleViewChecklist = (treatment: ScheduledTreatment) => {
    setSelectedTreatment(treatment)
    setChecklistDialogOpen(true)
  }

  const confirmReschedule = () => {
    console.log('Rescheduling treatment:', selectedTreatment?.id)
    toast.success('Treatment rescheduled successfully')
    setRescheduleDialogOpen(false)
    setSelectedTreatment(null)
  }

  const sendConfirmation = () => {
    console.log('Sending confirmation for:', selectedTreatment?.id)
    toast.success('Confirmation sent successfully')
    setConfirmationDialogOpen(false)
    setSelectedTreatment(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load scheduled treatments</p>
      </div>
    )
  }

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(currentYear - 1)
    } else {
      setCurrentMonth(currentMonth - 1)
    }
  }

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(currentYear + 1)
    } else {
      setCurrentMonth(currentMonth + 1)
    }
  }

  const getChecklistIcon = (label: string) => {
    if (label.toLowerCase().includes('visa') || label.toLowerCase().includes('flight')) return <Plane className="h-4 w-4" />
    if (label.toLowerCase().includes('medical') || label.toLowerCase().includes('report')) return <FileText className="h-4 w-4" />
    if (label.toLowerCase().includes('payment') || label.toLowerCase().includes('insurance')) return <CreditCard className="h-4 w-4" />
    if (label.toLowerCase().includes('pre-op') || label.toLowerCase().includes('instruction')) return <Stethoscope className="h-4 w-4" />
    return <FileCheck className="h-4 w-4" />
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Treatment Scheduling</h1>
          <p className="text-muted-foreground">
            Coordinate and manage scheduled treatments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'calendar' | 'list')}>
            <TabsList>
              <TabsTrigger value="list">
                <List className="h-4 w-4 mr-1" />
                List
              </TabsTrigger>
              <TabsTrigger value="calendar">
                <Grid3X3 className="h-4 w-4 mr-1" />
                Calendar
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Schedules</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="pending_confirmation">Pending Confirmation</SelectItem>
                <SelectItem value="rescheduled">Rescheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Button variant="outline" size="icon" onClick={prevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <CardTitle>{getMonthName(currentMonth)} {currentYear}</CardTitle>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
              {getMonthDays(currentYear, currentMonth).map((day, idx) => (
                <div
                  key={idx}
                  className={`min-h-24 p-1 border rounded-lg ${day ? 'bg-background' : 'bg-muted/30'}`}
                >
                  {day && (
                    <>
                      <div className="text-sm font-medium p-1">{day}</div>
                      <div className="space-y-1">
                        {treatmentsForDate(day).map(treatment => (
                          <div
                            key={treatment.id}
                            className="text-xs p-1 rounded bg-primary/10 text-primary cursor-pointer hover:bg-primary/20 truncate"
                            onClick={() => handleViewDetails(treatment)}
                          >
                            {treatment.patient.name.split(' ')[0]}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTreatments.length === 0 ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="flex h-48 items-center justify-center">
                  <p className="text-muted-foreground">No scheduled treatments found.</p>
                </CardContent>
              </Card>
            </div>
          ) : (
            filteredTreatments.map((treatment) => {
              const checklistProgress = getChecklistProgress(treatment.checklist)
              const daysUntil = getDaysUntil(treatment.date)

              return (
                <Card key={treatment.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {treatment.patient.name}
                        </CardTitle>
                        <CardDescription>
                          {treatment.patient.country}
                        </CardDescription>
                      </div>
                      {getStatusBadge(treatment.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    {/* Hospital & Procedure */}
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="font-medium">{treatment.hospital}</p>
                          <p className="text-xs text-muted-foreground">{treatment.hospitalAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{treatment.procedure}</p>
                          <p className="text-xs text-muted-foreground">{treatment.doctor}</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Date & Time */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Date</p>
                          <p className="font-medium">{formatDate(treatment.date)}</p>
                          {daysUntil > 0 && treatment.status !== 'completed' && (
                            <p className={`text-xs ${daysUntil <= 7 ? 'text-warning' : 'text-muted-foreground'}`}>
                              In {daysUntil} days
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Time</p>
                          <p className="font-medium">{treatment.time}</p>
                          <p className="text-xs text-muted-foreground">{treatment.duration}</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Pre-Treatment Checklist Progress */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Pre-Treatment Checklist</span>
                        <span className="text-sm text-muted-foreground">
                          {checklistProgress.completed}/{checklistProgress.total}
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            checklistProgress.percentage === 100
                              ? 'bg-success'
                              : checklistProgress.percentage >= 50
                              ? 'bg-primary'
                              : 'bg-warning'
                          }`}
                          style={{ width: `${checklistProgress.percentage}%` }}
                        />
                      </div>
                      <Button
                        variant="link"
                        size="sm"
                        className="px-0 h-auto mt-1"
                        onClick={() => handleViewChecklist(treatment)}
                      >
                        View Checklist
                      </Button>
                    </div>

                    {/* Cost */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Treatment Cost</span>
                      <span className="font-semibold text-primary">
                        {formatCurrency(treatment.cost, treatment.currency)}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-wrap gap-2 pt-4 border-t">
                    <Button variant="outline" size="sm" onClick={() => handleViewDetails(treatment)}>
                      Details
                    </Button>
                    {treatment.status !== 'completed' && treatment.status !== 'cancelled' && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => handleReschedule(treatment)}>
                          <RotateCcw className="mr-1 h-3 w-3" />
                          Reschedule
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => handleSendConfirmation(treatment)}>
                          <Send className="mr-1 h-3 w-3" />
                          Confirm
                        </Button>
                      </>
                    )}
                  </CardFooter>
                </Card>
              )
            })
          )}
        </div>
      )}

      {/* View Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Treatment Schedule Details</DialogTitle>
            <DialogDescription>
              {selectedTreatment?.id}
            </DialogDescription>
          </DialogHeader>
          {selectedTreatment && (
            <div className="grid gap-6">
              {/* Patient Information */}
              <div>
                <h3 className="font-semibold mb-3">Patient Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">{selectedTreatment.patient.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Country</p>
                    <p className="font-medium">{selectedTreatment.patient.country}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{selectedTreatment.patient.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedTreatment.patient.email}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Treatment Details */}
              <div>
                <h3 className="font-semibold mb-3">Treatment Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Procedure</p>
                    <p className="font-medium">{selectedTreatment.procedure}</p>
                    <Badge variant="secondary" className="mt-1">{selectedTreatment.procedureCategory}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Doctor</p>
                    <p className="font-medium">{selectedTreatment.doctor}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Hospital</p>
                    <p className="font-medium">{selectedTreatment.hospital}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />
                      {selectedTreatment.hospitalAddress}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Schedule */}
              <div>
                <h3 className="font-semibold mb-3">Schedule</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Surgery Date & Time</p>
                    <p className="font-medium">{formatDate(selectedTreatment.date)} at {selectedTreatment.time}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{selectedTreatment.duration}</p>
                  </div>
                  {selectedTreatment.preOpDate && (
                    <div>
                      <p className="text-sm text-muted-foreground">Pre-Op Date</p>
                      <p className="font-medium">{formatDate(selectedTreatment.preOpDate)}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Admission</p>
                    <p className="font-medium">{formatDate(selectedTreatment.admissionDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Expected Discharge</p>
                    <p className="font-medium">{formatDate(selectedTreatment.dischargeDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    {getStatusBadge(selectedTreatment.status)}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Cost */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Treatment Cost</p>
                  <p className="text-xl font-bold text-primary">
                    {formatCurrency(selectedTreatment.cost, selectedTreatment.currency)}
                  </p>
                </div>
              </div>

              {selectedTreatment.notes && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-2">Notes</h3>
                    <p className="text-sm text-muted-foreground">{selectedTreatment.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleDialogOpen} onOpenChange={setRescheduleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Treatment</DialogTitle>
            <DialogDescription>
              Select a new date and time for the treatment.
            </DialogDescription>
          </DialogHeader>
          {selectedTreatment && (
            <div className="py-4 space-y-4">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p className="text-sm">
                  <span className="font-medium">Patient:</span> {selectedTreatment.patient.name}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Procedure:</span> {selectedTreatment.procedure}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Current Date:</span> {formatDate(selectedTreatment.date)} at {selectedTreatment.time}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">New Date</label>
                  <Input type="date" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">New Time</label>
                  <Input type="time" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Reason for Rescheduling</label>
                <textarea
                  className="w-full h-20 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Enter reason..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRescheduleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmReschedule}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Confirm Reschedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Confirmation Dialog */}
      <Dialog open={confirmationDialogOpen} onOpenChange={setConfirmationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Confirmation</DialogTitle>
            <DialogDescription>
              Send treatment confirmation details to the patient and hospital.
            </DialogDescription>
          </DialogHeader>
          {selectedTreatment && (
            <div className="py-4 space-y-4">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p className="text-sm">
                  <span className="font-medium">Patient:</span> {selectedTreatment.patient.name}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Hospital:</span> {selectedTreatment.hospital}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Procedure:</span> {selectedTreatment.procedure}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Date:</span> {formatDate(selectedTreatment.date)} at {selectedTreatment.time}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Confirmation will be sent to:</p>
                <div className="text-sm space-y-1 text-muted-foreground">
                  <p>Patient: {selectedTreatment.patient.email}</p>
                  <p>Hospital: International Patient Desk</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmationDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={sendConfirmation}>
              <Send className="mr-2 h-4 w-4" />
              Send Confirmation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Checklist Dialog */}
      <Dialog open={checklistDialogOpen} onOpenChange={setChecklistDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Pre-Treatment Checklist</DialogTitle>
            <DialogDescription>
              {selectedTreatment?.patient.name} - {selectedTreatment?.procedure}
            </DialogDescription>
          </DialogHeader>
          {selectedTreatment && (
            <div className="py-4">
              <div className="space-y-3">
                {selectedTreatment.checklist.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border ${
                      item.completed ? 'bg-success/5 border-success/20' : 'bg-background'
                    }`}
                  >
                    <div className={`flex-shrink-0 ${item.completed ? 'text-success' : 'text-muted-foreground'}`}>
                      {item.completed ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        getChecklistIcon(item.label)
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${item.completed ? 'text-success' : ''}`}>
                        {item.label}
                      </p>
                      {item.required && !item.completed && (
                        <p className="text-xs text-warning">Required</p>
                      )}
                    </div>
                    {!item.completed && (
                      <Button variant="outline" size="sm">
                        Mark Done
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setChecklistDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
