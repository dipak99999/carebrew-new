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
import { useCases, useCaseStats } from '@/hooks/useCases'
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
  Loader2,
} from 'lucide-react'

const statusConfig = {
  new: { label: 'New Request', color: 'info', icon: Clock },
  under_review: { label: 'Under Review', color: 'warning', icon: FileText },
  in_progress: { label: 'Active', color: 'success', icon: CheckCircle },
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

  const { data: casesData, isLoading } = useCases({
    status: statusFilter === 'all' ? undefined : statusFilter,
    urgency: urgencyFilter === 'all' ? undefined : urgencyFilter,
    search: searchQuery,
    page: 1,
    limit: 50,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  })

  const { data: stats } = useCaseStats()

  const cases = (() => { const d = casesData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const meta = casesData?.meta

  const newCases = cases.filter((c: any) => c.status === 'new')
  const activeCases = cases.filter((c: any) => ['in_progress', 'under_review'].includes(c.status))
  const completedCases = cases.filter((c: any) => c.status === 'completed')

  const CaseCard = ({ caseData }: { caseData: any }) => {
    const status = statusConfig[caseData.status as keyof typeof statusConfig]
    const urgency = urgencyConfig[caseData.urgency as keyof typeof urgencyConfig]
    const StatusIcon = status?.icon || Clock

    return (
      <Link
        to={`/cases/${caseData.id}`}
        className="card-dashboard p-4 hover:border-primary/50 transition-colors block"
      >
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback>
              {caseData.patientName?.split(' ').map((n: string) => n[0]).join('') || 'PT'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold truncate">{caseData.patientName}</h3>
              {urgency && (
                <Badge variant={urgency.color as any} className="shrink-0">
                  {urgency.label}
                </Badge>
              )}
              {status && (
                <Badge variant={status.color as any} className="gap-1 shrink-0">
                  <StatusIcon className="h-3 w-3" />
                  {status.label}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">
              {caseData.caseTitle || caseData.chiefComplaint}
            </p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                {caseData.patientEmail}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(caseData.createdAt)}
              </span>
              {caseData.symptoms && caseData.symptoms.length > 0 && (
                <span className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {caseData.symptoms.length} symptoms
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-xs text-muted-foreground">
              {getRelativeTime(caseData.updatedAt)}
            </span>
            {caseData.consentGiven === false && (
              <Badge variant="warning" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                No Consent
              </Badge>
            )}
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
              <p className="text-2xl font-bold">{stats?.newCases || newCases.length}</p>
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
              <p className="text-2xl font-bold">{stats?.underReviewCases || 0}</p>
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
              <p className="text-2xl font-bold">{stats?.inProgressCases || activeCases.length}</p>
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
              <p className="text-2xl font-bold">{stats?.completedCases || completedCases.length}</p>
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
            <SelectItem value="under_review">Under Review</SelectItem>
            <SelectItem value="in_progress">Active</SelectItem>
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
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">{cases.length}</Badge>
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
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : cases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No cases found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          ) : (
            cases.map((c: any) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>

        <TabsContent value="new" className="space-y-4 mt-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : newCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No new requests</h3>
              <p className="text-muted-foreground">All caught up!</p>
            </div>
          ) : (
            newCases.map((c: any) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-4 mt-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : activeCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No active cases</h3>
            </div>
          ) : (
            activeCases.map((c: any) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4 mt-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : completedCases.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No completed cases yet</h3>
            </div>
          ) : (
            completedCases.map((c: any) => <CaseCard key={c.id} caseData={c} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
