import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  Filter,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  FileText,
  MessageSquare,
  Globe,
  Calendar,
  Shield,
} from 'lucide-react'

type CaseStatus = 'new' | 'reviewing' | 'active' | 'completed' | 'on_hold'
type Urgency = 'high' | 'medium' | 'low'

interface PatientCase {
  id: string
  patientName: string
  country: string
  procedure: string
  status: CaseStatus
  urgency: Urgency
  createdAt: string
  lastActivity: string
  hasRecords: boolean
  recordsCount: number
  unreadMessages: number
}

const mockCases: PatientCase[] = [
  {
    id: '1',
    patientName: 'John Smith',
    country: 'United States',
    procedure: 'Cardiac Bypass Surgery',
    status: 'active',
    urgency: 'high',
    createdAt: '2024-01-10',
    lastActivity: '2024-01-16T14:30:00',
    hasRecords: true,
    recordsCount: 12,
    unreadMessages: 2,
  },
  {
    id: '2',
    patientName: 'Emma Wilson',
    country: 'United States',
    procedure: 'Cardiac Bypass Surgery',
    status: 'new',
    urgency: 'high',
    createdAt: '2024-01-16',
    lastActivity: '2024-01-16T08:30:00',
    hasRecords: true,
    recordsCount: 5,
    unreadMessages: 0,
  },
  {
    id: '3',
    patientName: 'David Brown',
    country: 'United Kingdom',
    procedure: 'Angioplasty',
    status: 'new',
    urgency: 'medium',
    createdAt: '2024-01-16',
    lastActivity: '2024-01-16T06:15:00',
    hasRecords: true,
    recordsCount: 8,
    unreadMessages: 1,
  },
  {
    id: '4',
    patientName: 'Lisa Anderson',
    country: 'Australia',
    procedure: 'Heart Valve Replacement',
    status: 'reviewing',
    urgency: 'medium',
    createdAt: '2024-01-14',
    lastActivity: '2024-01-15T22:00:00',
    hasRecords: false,
    recordsCount: 0,
    unreadMessages: 0,
  },
  {
    id: '5',
    patientName: 'Michael Chen',
    country: 'Canada',
    procedure: 'Coronary Stent Placement',
    status: 'active',
    urgency: 'medium',
    createdAt: '2024-01-08',
    lastActivity: '2024-01-15T10:00:00',
    hasRecords: true,
    recordsCount: 15,
    unreadMessages: 0,
  },
  {
    id: '6',
    patientName: 'Sarah Johnson',
    country: 'Germany',
    procedure: 'Pacemaker Implantation',
    status: 'completed',
    urgency: 'low',
    createdAt: '2023-12-20',
    lastActivity: '2024-01-12T16:00:00',
    hasRecords: true,
    recordsCount: 22,
    unreadMessages: 0,
  },
]

const statusConfig = {
  new: { label: 'New Request', color: 'info', icon: Clock },
  reviewing: { label: 'Under Review', color: 'warning', icon: FileText },
  active: { label: 'Active', color: 'success', icon: CheckCircle },
  completed: { label: 'Completed', color: 'secondary', icon: CheckCircle },
  on_hold: { label: 'On Hold', color: 'destructive', icon: AlertCircle },
}

const urgencyConfig = {
  high: { label: 'High', color: 'destructive' },
  medium: { label: 'Medium', color: 'warning' },
  low: { label: 'Low', color: 'secondary' },
}

export default function PatientCases() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all')

  const filteredCases = mockCases.filter((c) => {
    const matchesSearch =
      c.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.procedure.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter
    const matchesUrgency = urgencyFilter === 'all' || c.urgency === urgencyFilter
    return matchesSearch && matchesStatus && matchesUrgency
  })

  const newCases = filteredCases.filter((c) => c.status === 'new')
  const activeCases = filteredCases.filter((c) => c.status === 'active' || c.status === 'reviewing')
  const completedCases = filteredCases.filter((c) => c.status === 'completed')

  const CaseCard = ({ caseData }: { caseData: PatientCase }) => {
    const status = statusConfig[caseData.status]
    const urgency = urgencyConfig[caseData.urgency]
    const StatusIcon = status.icon

    return (
      <Link
        to={`/cases/${caseData.id}`}
        className="card-dashboard p-4 hover:border-primary/50 transition-colors block"
      >
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback>
              {caseData.patientName.split(' ').map((n) => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold truncate">{caseData.patientName}</h3>
              <Badge variant={urgency.color as any} className="shrink-0">
                {urgency.label}
              </Badge>
              <Badge variant={status.color as any} className="gap-1 shrink-0">
                <StatusIcon className="h-3 w-3" />
                {status.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground truncate">{caseData.procedure}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                {caseData.country}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(caseData.createdAt)}
              </span>
              {caseData.hasRecords && (
                <span className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {caseData.recordsCount} records
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-xs text-muted-foreground">
              {getRelativeTime(caseData.lastActivity)}
            </span>
            <div className="flex items-center gap-2">
              {caseData.unreadMessages > 0 && (
                <Badge variant="destructive" className="gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {caseData.unreadMessages}
                </Badge>
              )}
              {!caseData.hasRecords && (
                <Badge variant="warning" className="gap-1">
                  <AlertCircle className="h-3 w-3" />
                  No Records
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patient Cases</h1>
          <p className="text-muted-foreground">Manage patient inquiries and active cases</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Clock className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockCases.filter((c) => c.status === 'new').length}</p>
              <p className="text-sm text-muted-foreground">New Requests</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <FileText className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockCases.filter((c) => c.status === 'reviewing').length}</p>
              <p className="text-sm text-muted-foreground">Under Review</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <Users className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockCases.filter((c) => c.status === 'active').length}</p>
              <p className="text-sm text-muted-foreground">Active Cases</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <CheckCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockCases.filter((c) => c.status === 'completed').length}</p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search patients or procedures..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New Requests</SelectItem>
            <SelectItem value="reviewing">Under Review</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="All Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">
            All Cases
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">{filteredCases.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="new">
            New Requests
            {newCases.length > 0 && (
              <Badge variant="info" className="ml-2 h-5 px-1.5">{newCases.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="active">
            Active
            {activeCases.length > 0 && (
              <Badge variant="success" className="ml-2 h-5 px-1.5">{activeCases.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-6">
          {filteredCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No cases found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredCases.map((c) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>

        <TabsContent value="new" className="space-y-4 mt-6">
          {newCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No new requests</h3>
              <p className="text-muted-foreground">All caught up!</p>
            </div>
          ) : (
            newCases.map((c) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-4 mt-6">
          {activeCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No active cases</h3>
            </div>
          ) : (
            activeCases.map((c) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4 mt-6">
          {completedCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No completed cases yet</h3>
            </div>
          ) : (
            completedCases.map((c) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
