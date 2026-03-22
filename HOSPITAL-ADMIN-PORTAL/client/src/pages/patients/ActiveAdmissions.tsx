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
  Loader2,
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
import { usePatients } from '@/hooks/usePatients'

const statusConfig = {
  inquiry: { label: 'Inquiry', className: 'bg-info/15 text-info' },
  consultation_booked: { label: 'Consultation Booked', className: 'bg-primary/15 text-primary' },
  active: { label: 'Active', className: 'bg-success/15 text-success' },
  discharged: { label: 'Discharged', className: 'bg-muted text-muted-foreground' },
  inactive: { label: 'Inactive', className: 'bg-destructive/15 text-destructive' },
}

const priorityConfig = {
  low: { label: 'Low', className: 'text-muted-foreground', icon: CheckCircle },
  medium: { label: 'Medium', className: 'text-info', icon: Activity },
  high: { label: 'High', className: 'text-warning', icon: AlertCircle },
  critical: { label: 'Critical', className: 'text-destructive', icon: AlertCircle },
}

export default function ActiveAdmissions() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch active patients from API
  const { data: patientsData, isLoading } = usePatients({
    status: 'active',
    search: searchQuery || undefined,
  })

  const activePatients = (() => { const d = patientsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const totalActive = patientsData?.meta?.total || 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Active Admissions</h1>
          <p className="text-muted-foreground">
            {totalActive} patients currently active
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
                <p className="text-sm text-muted-foreground">Total Active</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : totalActive}</p>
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
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold">
                  {isLoading ? '-' : activePatients.filter(p => p.priority === 'high' || p.priority === 'critical').length}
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
                <p className="text-sm text-muted-foreground">Assigned</p>
                <p className="text-2xl font-bold">
                  {isLoading ? '-' : activePatients.filter(p => p.assignedDoctorId).length}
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
                <p className="text-sm text-muted-foreground">Unassigned</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : activePatients.filter(p => !p.assignedDoctorId).length}</p>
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
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : activePatients.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <Bed className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No active patients found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery ? 'Try adjusting your search' : 'Active patients will appear here'}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activePatients.map((patient) => {
            const priorityInfo = priorityConfig[patient.priority as keyof typeof priorityConfig] || priorityConfig.low
            const PriorityIcon = priorityInfo.icon
            return (
              <Card key={patient.id} className="card-dashboard">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>{getInitials(`${patient.firstName} ${patient.lastName}`)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{patient.firstName} {patient.lastName}</p>
                        <p className="text-sm text-muted-foreground">{patient.patientNumber}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/patients/${patient.id}`)}>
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
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium truncate">{patient.email}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="text-sm font-medium">{patient.phone}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Age / Gender</p>
                      <p className="text-sm font-medium capitalize">
                        {patient.age} / {patient.gender}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Blood Group</p>
                      <p className="text-sm font-medium">{patient.bloodGroup || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Country</p>
                      <p className="text-sm font-medium flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {patient.country}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Current Stage</p>
                      <p className="text-sm font-medium">{patient.currentStage}</p>
                    </div>
                  </div>

                  {patient.notes && (
                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground mb-1">Notes</p>
                      <p className="text-sm line-clamp-2">{patient.notes}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <div className="flex items-center gap-2">
                      <Badge className={cn('font-medium', statusConfig[patient.status as keyof typeof statusConfig]?.className || 'bg-muted text-muted-foreground')}>
                        {statusConfig[patient.status as keyof typeof statusConfig]?.label || patient.status}
                      </Badge>
                      <div className={cn('flex items-center gap-1 text-sm', priorityInfo.className)}>
                        <PriorityIcon className="h-4 w-4" />
                        {priorityInfo.label}
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => navigate(`/patients/${patient.id}/journey`)}>
                      View Journey
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
