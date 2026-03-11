import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Filter,
  Eye,
  UserCog,
  MessageSquare,
  Clock,
  Globe,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn, formatDate, formatCurrency, getRelativeTime, getInitials } from '@/lib/utils'
import { usePatients } from '@/hooks/usePatients'

const statusConfig = {
  inquiry: { label: 'Inquiry', className: 'bg-info/15 text-info' },
  consultation_booked: { label: 'Consultation Booked', className: 'bg-warning/15 text-warning' },
  active: { label: 'Active', className: 'bg-success/15 text-success' },
  discharged: { label: 'Discharged', className: 'bg-muted text-muted-foreground' },
  inactive: { label: 'Inactive', className: 'bg-destructive/15 text-destructive' },
}

const sourceConfig = {
  website: { label: 'Website', icon: Globe },
  online: { label: 'Online Portal', icon: Globe },
  referral: { label: 'Referral', icon: UserCog },
  partner: { label: 'Partner', icon: Globe },
  direct: { label: 'Direct', icon: MessageSquare },
  other: { label: 'Other', icon: MessageSquare },
}

export default function NewInquiries() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch inquiry patients from API - filter by currentStage = 'inquiry'
  const { data: patientsData, isLoading } = usePatients({
    stage: 'inquiry',
    search: searchQuery || undefined,
  })

  const inquiries = patientsData?.data || []
  const totalInquiries = patientsData?.meta?.total || 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">New Inquiries</h1>
          <p className="text-muted-foreground">
            {totalInquiries} inquiries awaiting response
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Inquiries</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : totalInquiries}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Clock className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : inquiries.filter(p => p.priority === 'high' || p.priority === 'critical').length}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <MessageSquare className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Assigned</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : inquiries.filter(p => p.assignedDoctorId).length}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <CheckCircle className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unassigned</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : inquiries.filter(p => !p.assignedDoctorId).length}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search inquiries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Inquiries Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : inquiries.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No inquiries found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery ? 'Try adjusting your search' : 'New inquiries will appear here'}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {inquiries.map((patient) => {
            const SourceIcon = sourceConfig[patient.source as keyof typeof sourceConfig]?.icon || MessageSquare
            return (
              <Card key={patient.id} className="card-dashboard hover:border-primary/30 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>{getInitials(`${patient.firstName} ${patient.lastName}`)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{patient.firstName} {patient.lastName}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Globe className="h-3 w-3" />
                          {patient.country || (typeof patient.address === 'object' ? patient.address?.country : '') || 'Unknown'}
                        </div>
                      </div>
                    </div>
                    <Badge className={cn('font-medium', statusConfig[patient.status as keyof typeof statusConfig]?.className || 'bg-muted text-muted-foreground')}>
                      {statusConfig[patient.status as keyof typeof statusConfig]?.label || patient.status}
                    </Badge>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Patient ID</span>
                      <span className="font-medium">{patient.patientNumber}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Email</span>
                      <span className="font-medium">{patient.email}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Phone</span>
                      <span className="font-medium">{patient.phone}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Source</span>
                      <div className="flex items-center gap-1">
                        <SourceIcon className="h-3 w-3" />
                        {sourceConfig[patient.source as keyof typeof sourceConfig]?.label || patient.source}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Priority</span>
                      <Badge variant={patient.priority === 'critical' || patient.priority === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                        {patient.priority}
                      </Badge>
                    </div>
                  </div>

                  {(patient.patientNotes || patient.notes) && (
                    <div className="mb-4 p-3 rounded-lg bg-muted/50">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Inquiry Details</p>
                      <p className="text-sm line-clamp-3">{patient.patientNotes || patient.notes}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <span className="text-xs text-muted-foreground">
                      {getRelativeTime(new Date(patient.createdAt))}
                    </span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/patients/${patient.id}`)}>
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm">
                        Create Proposal
                      </Button>
                    </div>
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
