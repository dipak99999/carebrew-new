import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Bed,
  Calendar,
  Clock,
  User,
  Activity,
  AlertCircle,
  CheckCircle,
  MoreHorizontal,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn, formatDate, getInitials } from '@/lib/utils'

// Mock admissions data
const mockAdmissions = [
  {
    id: 'ADM-001',
    patient: {
      id: 'PAT-003',
      name: 'Ahmed Hassan',
      nationality: 'UAE',
    },
    treatment: 'Knee Replacement Surgery',
    doctor: 'Dr. Michael Patel',
    room: 'Room 302 - Deluxe',
    admissionDate: '2024-01-20',
    expectedDischarge: '2024-01-28',
    status: 'in_treatment',
    progress: 60,
    vitals: 'stable',
    notes: 'Surgery completed successfully. Physical therapy started.',
  },
  {
    id: 'ADM-002',
    patient: {
      id: 'PAT-006',
      name: 'Lisa Anderson',
      nationality: 'USA',
    },
    treatment: 'Hip Replacement',
    doctor: 'Dr. Emily Watson',
    room: 'Room 415 - Suite',
    admissionDate: '2024-01-18',
    expectedDischarge: '2024-01-26',
    status: 'recovery',
    progress: 85,
    vitals: 'stable',
    notes: 'Excellent recovery. Walking with assistance.',
  },
  {
    id: 'ADM-003',
    patient: {
      id: 'PAT-007',
      name: 'David Chen',
      nationality: 'Singapore',
    },
    treatment: 'Cardiac Stenting',
    doctor: 'Dr. Sarah Chen',
    room: 'Room 201 - ICU',
    admissionDate: '2024-01-22',
    expectedDischarge: '2024-01-25',
    status: 'pre_admission',
    progress: 20,
    vitals: 'monitoring',
    notes: 'Pre-operative tests completed. Surgery scheduled for tomorrow.',
  },
  {
    id: 'ADM-004',
    patient: {
      id: 'PAT-008',
      name: 'Elena Petrova',
      nationality: 'Russia',
    },
    treatment: 'Spine Surgery',
    doctor: 'Dr. James Wilson',
    room: 'Room 308 - Deluxe',
    admissionDate: '2024-01-15',
    expectedDischarge: '2024-01-30',
    status: 'in_treatment',
    progress: 45,
    vitals: 'stable',
    notes: 'Post-surgery day 3. Pain management ongoing.',
  },
]

const statusConfig = {
  pre_admission: { label: 'Pre-Admission', className: 'bg-info/15 text-info' },
  admitted: { label: 'Admitted', className: 'bg-primary/15 text-primary' },
  in_treatment: { label: 'In Treatment', className: 'bg-warning/15 text-warning' },
  recovery: { label: 'Recovery', className: 'bg-success/15 text-success' },
}

const vitalsConfig = {
  stable: { label: 'Stable', className: 'text-success', icon: CheckCircle },
  monitoring: { label: 'Monitoring', className: 'text-warning', icon: Activity },
  critical: { label: 'Critical', className: 'text-destructive', icon: AlertCircle },
}

export default function ActiveAdmissions() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredAdmissions = mockAdmissions.filter((admission) =>
    admission.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    admission.treatment.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Active Admissions</h1>
          <p className="text-muted-foreground">
            {mockAdmissions.length} patients currently admitted
          </p>
        </div>
        <Button>
          <Bed className="h-4 w-4 mr-2" />
          New Admission
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Admitted</p>
                <p className="text-2xl font-bold">{mockAdmissions.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Bed className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Treatment</p>
                <p className="text-2xl font-bold">
                  {mockAdmissions.filter((a) => a.status === 'in_treatment').length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Activity className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Recovery</p>
                <p className="text-2xl font-bold">
                  {mockAdmissions.filter((a) => a.status === 'recovery').length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Discharges Today</p>
                <p className="text-2xl font-bold">2</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Calendar className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search admissions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Admissions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredAdmissions.map((admission) => {
          const VitalsIcon = vitalsConfig[admission.vitals as keyof typeof vitalsConfig].icon
          return (
            <Card key={admission.id} className="card-dashboard">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>{getInitials(admission.patient.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{admission.patient.name}</p>
                      <p className="text-sm text-muted-foreground">{admission.treatment}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/patients/${admission.patient.id}`)}>
                        View Patient
                      </DropdownMenuItem>
                      <DropdownMenuItem>Update Status</DropdownMenuItem>
                      <DropdownMenuItem>Add Notes</DropdownMenuItem>
                      <DropdownMenuItem>Discharge</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Room</p>
                    <p className="text-sm font-medium flex items-center gap-1">
                      <Bed className="h-3 w-3" />
                      {admission.room}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Doctor</p>
                    <p className="text-sm font-medium flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {admission.doctor}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Admission Date</p>
                    <p className="text-sm font-medium flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(admission.admissionDate)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Expected Discharge</p>
                    <p className="text-sm font-medium flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(admission.expectedDischarge)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Treatment Progress</span>
                    <span className="text-sm text-muted-foreground">{admission.progress}%</span>
                  </div>
                  <Progress value={admission.progress} className="h-2" />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  <div className="flex items-center gap-2">
                    <Badge className={cn('font-medium', statusConfig[admission.status as keyof typeof statusConfig].className)}>
                      {statusConfig[admission.status as keyof typeof statusConfig].label}
                    </Badge>
                    <div className={cn('flex items-center gap-1 text-sm', vitalsConfig[admission.vitals as keyof typeof vitalsConfig].className)}>
                      <VitalsIcon className="h-4 w-4" />
                      {vitalsConfig[admission.vitals as keyof typeof vitalsConfig].label}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate(`/patients/${admission.patient.id}/journey`)}>
                    View Journey
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
