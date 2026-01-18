import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { followUpService } from '@/services/follow-up.service'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Pill,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  Bell,
  Plus,
  ChevronRight,
  Sun,
  Sunset,
  Moon,
  Coffee,
  RefreshCw,
  Info,
  Edit,
  Trash2,
} from 'lucide-react'

type MedicationFrequency = 'once_daily' | 'twice_daily' | 'three_times_daily' | 'as_needed'
type DoseStatus = 'taken' | 'missed' | 'upcoming' | 'skipped'

interface Medication {
  id: string
  name: string
  dosage: string
  frequency: MedicationFrequency
  instructions: string
  prescribedBy: string
  startDate: string
  endDate?: string
  refillDate?: string
  remainingDoses: number
  totalDoses: number
  category: 'cardiac' | 'pain' | 'antibiotic' | 'supplement' | 'other'
}

interface DoseSchedule {
  id: string
  medicationId: string
  time: string
  period: 'morning' | 'afternoon' | 'evening' | 'night'
  status: DoseStatus
}

const mockMedications: Medication[] = [
  {
    id: '1',
    name: 'Aspirin',
    dosage: '75mg',
    frequency: 'once_daily',
    instructions: 'Take with food in the morning',
    prescribedBy: 'Dr. Rajesh Patel',
    startDate: '2024-01-10',
    refillDate: '2024-02-10',
    remainingDoses: 24,
    totalDoses: 30,
    category: 'cardiac',
  },
  {
    id: '2',
    name: 'Atorvastatin',
    dosage: '20mg',
    frequency: 'once_daily',
    instructions: 'Take at bedtime',
    prescribedBy: 'Dr. Rajesh Patel',
    startDate: '2024-01-10',
    refillDate: '2024-02-10',
    remainingDoses: 24,
    totalDoses: 30,
    category: 'cardiac',
  },
  {
    id: '3',
    name: 'Metoprolol',
    dosage: '50mg',
    frequency: 'twice_daily',
    instructions: 'Take morning and evening with water',
    prescribedBy: 'Dr. Rajesh Patel',
    startDate: '2024-01-10',
    remainingDoses: 42,
    totalDoses: 60,
    category: 'cardiac',
  },
  {
    id: '4',
    name: 'Paracetamol',
    dosage: '500mg',
    frequency: 'as_needed',
    instructions: 'Take for pain relief, max 4 tablets per day',
    prescribedBy: 'Dr. Rajesh Patel',
    startDate: '2024-01-10',
    endDate: '2024-01-24',
    remainingDoses: 20,
    totalDoses: 28,
    category: 'pain',
  },
]

const mockTodaySchedule: DoseSchedule[] = [
  { id: '1', medicationId: '1', time: '08:00', period: 'morning', status: 'taken' },
  { id: '2', medicationId: '3', time: '08:00', period: 'morning', status: 'taken' },
  { id: '3', medicationId: '3', time: '20:00', period: 'evening', status: 'upcoming' },
  { id: '4', medicationId: '2', time: '22:00', period: 'night', status: 'upcoming' },
]

const periodConfig = {
  morning: { label: 'Morning', icon: Sun, time: '6 AM - 12 PM', color: 'warning' },
  afternoon: { label: 'Afternoon', icon: Coffee, time: '12 PM - 5 PM', color: 'info' },
  evening: { label: 'Evening', icon: Sunset, time: '5 PM - 9 PM', color: 'primary' },
  night: { label: 'Night', icon: Moon, time: '9 PM - 6 AM', color: 'secondary' },
}

const categoryColors = {
  cardiac: 'destructive',
  pain: 'warning',
  antibiotic: 'info',
  supplement: 'success',
  other: 'secondary',
}

export default function MedicationReminders() {
  const [activeTab, setActiveTab] = useState('today')
  const [medications, setMedications] = useState<Medication[]>([])
  const [todaySchedule, setTodaySchedule] = useState<DoseSchedule[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMedicationData()
  }, [])

  const loadMedicationData = async () => {
    try {
      setLoading(true)
      const [medsData, scheduleData] = await Promise.all([
        followUpService.getMedications(),
        followUpService.getTodaySchedule(),
      ])
      setMedications(medsData)
      setTodaySchedule(scheduleData)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load medications:', error)
      toast.error('Failed to load medication data')
      setLoading(false)
    }
  }

  const logMedication = async (medicationId: string, status: DoseStatus) => {
    try {
      await followUpService.logMedication({
        medicationId,
        takenAt: new Date().toISOString(),
        status,
      })
      toast.success('Medication logged successfully')
      loadMedicationData() // Reload data
    } catch (error: any) {
      console.error('Failed to log medication:', error)
      toast.error('Failed to log medication')
    }
  }

  const mockMedications = medications
  const mockTodaySchedule = todaySchedule

  const getMedicationById = (id: string) => medications.find((m) => m.id === id)

  const takenToday = mockTodaySchedule.filter((d) => d.status === 'taken').length
  const totalToday = mockTodaySchedule.length
  const adherenceRate = Math.round((takenToday / totalToday) * 100)

  const groupedSchedule = mockTodaySchedule.reduce(
    (acc, dose) => {
      if (!acc[dose.period]) acc[dose.period] = []
      acc[dose.period].push(dose)
      return acc
    },
    {} as Record<string, DoseSchedule[]>
  )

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
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/follow-up">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Medication Reminders</h1>
          <p className="text-muted-foreground">Manage your medications and schedules</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Medication
        </Button>
      </div>

      {/* Today's Progress */}
      <div className="card-dashboard p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">Today's Progress</h2>
            <p className="text-sm text-muted-foreground">
              {formatDate(new Date().toISOString())}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-primary">{adherenceRate}%</p>
            <p className="text-sm text-muted-foreground">Adherence</p>
          </div>
        </div>
        <Progress value={adherenceRate} className="h-3 mb-2" />
        <p className="text-sm text-muted-foreground">
          {takenToday} of {totalToday} doses taken today
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="today">Today's Schedule</TabsTrigger>
          <TabsTrigger value="medications">
            My Medications
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">
              {mockMedications.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-6 mt-6">
          {Object.entries(periodConfig).map(([period, config]) => {
            const doses = groupedSchedule[period] || []
            if (doses.length === 0) return null

            const PeriodIcon = config.icon
            const allTaken = doses.every((d) => d.status === 'taken')

            return (
              <div key={period} className="card-dashboard p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg bg-${config.color}/10`}>
                    <PeriodIcon className={`h-5 w-5 text-${config.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{config.label}</h3>
                    <p className="text-sm text-muted-foreground">{config.time}</p>
                  </div>
                  {allTaken && (
                    <Badge variant="success" className="ml-auto gap-1">
                      <CheckCircle className="h-3 w-3" />
                      All Taken
                    </Badge>
                  )}
                </div>

                <div className="space-y-3">
                  {doses.map((dose) => {
                    const medication = getMedicationById(dose.medicationId)
                    if (!medication) return null

                    return (
                      <div
                        key={dose.id}
                        className={cn(
                          'flex items-center gap-4 p-3 rounded-lg border',
                          dose.status === 'taken'
                            ? 'border-success/30 bg-success/5'
                            : 'border-border bg-muted/30'
                        )}
                      >
                        <div
                          className={cn(
                            'w-10 h-10 rounded-full flex items-center justify-center',
                            dose.status === 'taken' ? 'bg-success text-white' : 'bg-muted'
                          )}
                        >
                          {dose.status === 'taken' ? (
                            <CheckCircle className="h-5 w-5" />
                          ) : (
                            <Pill className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{medication.name}</h4>
                            <Badge variant={categoryColors[medication.category] as any}>
                              {medication.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {medication.dosage} &bull; {medication.instructions}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{dose.time}</p>
                          {dose.status === 'taken' ? (
                            <p className="text-xs text-success">Taken</p>
                          ) : (
                            <Button size="sm" className="mt-1">
                              Take Now
                            </Button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </TabsContent>

        <TabsContent value="medications" className="space-y-4 mt-6">
          {mockMedications.map((medication) => {
            const remainingPercentage = (medication.remainingDoses / medication.totalDoses) * 100
            const isLowStock = remainingPercentage < 30

            return (
              <div key={medication.id} className="card-dashboard p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-primary/10">
                      <Pill className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">{medication.name}</h3>
                        <Badge variant={categoryColors[medication.category] as any}>
                          {medication.category}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground">{medication.dosage}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Frequency</p>
                    <p className="font-medium">
                      {medication.frequency === 'once_daily'
                        ? 'Once daily'
                        : medication.frequency === 'twice_daily'
                          ? 'Twice daily'
                          : medication.frequency === 'three_times_daily'
                            ? 'Three times daily'
                            : 'As needed'}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Prescribed By</p>
                    <p className="font-medium">{medication.prescribedBy}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Start Date</p>
                    <p className="font-medium">{formatDate(medication.startDate)}</p>
                  </div>
                  {medication.endDate && (
                    <div>
                      <p className="text-muted-foreground">End Date</p>
                      <p className="font-medium">{formatDate(medication.endDate)}</p>
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-muted/50 mb-4">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-primary mt-0.5" />
                    <p className="text-sm text-muted-foreground">{medication.instructions}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-sm">
                      <p className="text-muted-foreground">Remaining</p>
                      <div className="flex items-center gap-2">
                        <Progress value={remainingPercentage} className="w-24 h-2" />
                        <span className="font-medium">
                          {medication.remainingDoses}/{medication.totalDoses}
                        </span>
                      </div>
                    </div>
                    {isLowStock && (
                      <Badge variant="warning" className="gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Low Stock
                      </Badge>
                    )}
                  </div>
                  {medication.refillDate && (
                    <div className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Refill by {formatDate(medication.refillDate)}
                      </span>
                      <Button variant="outline" size="sm">
                        Request Refill
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Medication History</h3>
              <Button variant="outline" size="sm">
                Export Report
              </Button>
            </div>

            {/* Weekly Adherence Chart Placeholder */}
            <div className="grid grid-cols-7 gap-2 mb-6">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <div key={day} className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">{day}</p>
                  <div
                    className={cn(
                      'w-full aspect-square rounded-lg flex items-center justify-center text-sm font-medium',
                      i < 3
                        ? 'bg-success/20 text-success'
                        : i === 3
                          ? 'bg-warning/20 text-warning'
                          : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {i < 3 ? '100%' : i === 3 ? '75%' : '-'}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Recent Activity</p>
              {[
                { date: '2024-01-16 08:00', med: 'Aspirin 75mg', status: 'taken' },
                { date: '2024-01-16 08:00', med: 'Metoprolol 50mg', status: 'taken' },
                { date: '2024-01-15 22:00', med: 'Atorvastatin 20mg', status: 'taken' },
                { date: '2024-01-15 20:00', med: 'Metoprolol 50mg', status: 'missed' },
              ].map((entry, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 rounded-lg bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-2 h-2 rounded-full',
                        entry.status === 'taken' ? 'bg-success' : 'bg-destructive'
                      )}
                    />
                    <span className="text-sm">{entry.med}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span>{entry.date}</span>
                    <Badge variant={entry.status === 'taken' ? 'success' : 'destructive'}>
                      {entry.status === 'taken' ? 'Taken' : 'Missed'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
