import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate, formatCurrency, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Search,
  Plus,
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Edit,
  Eye,
  Send,
  FileText,
  DollarSign,
  Calendar,
  Shield,
  ChevronRight,
  Copy,
} from 'lucide-react'

type PlanStatus = 'draft' | 'sent' | 'approved' | 'revision_requested' | 'rejected' | 'expired'

interface TreatmentPlan {
  id: string
  patientName: string
  procedure: string
  status: PlanStatus
  totalCost: number
  createdAt: string
  sentAt?: string
  lastUpdated: string
  version: number
  isTemplate: boolean
  blockchainHash?: string
}

const mockPlans: TreatmentPlan[] = [
  {
    id: '1',
    patientName: 'John Smith',
    procedure: 'Cardiac Bypass Surgery',
    status: 'approved',
    totalCost: 12500,
    createdAt: '2024-01-13',
    sentAt: '2024-01-13',
    lastUpdated: '2024-01-14T15:00:00',
    version: 2,
    isTemplate: false,
    blockchainHash: '0x8a7b9c0d...',
  },
  {
    id: '2',
    patientName: 'Emma Wilson',
    procedure: 'Cardiac Bypass Surgery',
    status: 'sent',
    totalCost: 13200,
    createdAt: '2024-01-16',
    sentAt: '2024-01-16',
    lastUpdated: '2024-01-16T10:00:00',
    version: 1,
    isTemplate: false,
  },
  {
    id: '3',
    patientName: 'David Brown',
    procedure: 'Angioplasty',
    status: 'draft',
    totalCost: 5800,
    createdAt: '2024-01-16',
    lastUpdated: '2024-01-16T08:00:00',
    version: 1,
    isTemplate: false,
  },
  {
    id: '4',
    patientName: 'Michael Chen',
    procedure: 'Coronary Stent Placement',
    status: 'revision_requested',
    totalCost: 7200,
    createdAt: '2024-01-12',
    sentAt: '2024-01-12',
    lastUpdated: '2024-01-15T14:00:00',
    version: 1,
    isTemplate: false,
  },
  {
    id: '5',
    patientName: 'Lisa Anderson',
    procedure: 'Heart Valve Replacement',
    status: 'rejected',
    totalCost: 18500,
    createdAt: '2024-01-08',
    sentAt: '2024-01-08',
    lastUpdated: '2024-01-10T09:00:00',
    version: 1,
    isTemplate: false,
  },
]

const mockTemplates: TreatmentPlan[] = [
  {
    id: 't1',
    patientName: 'Template',
    procedure: 'Cardiac Bypass Surgery - Standard',
    status: 'draft',
    totalCost: 12000,
    createdAt: '2023-12-01',
    lastUpdated: '2024-01-10T10:00:00',
    version: 5,
    isTemplate: true,
  },
  {
    id: 't2',
    patientName: 'Template',
    procedure: 'Angioplasty - Single Vessel',
    status: 'draft',
    totalCost: 5500,
    createdAt: '2023-11-15',
    lastUpdated: '2024-01-05T14:00:00',
    version: 3,
    isTemplate: true,
  },
]

const statusConfig = {
  draft: { label: 'Draft', color: 'secondary', icon: Edit },
  sent: { label: 'Sent', color: 'info', icon: Send },
  approved: { label: 'Approved', color: 'success', icon: CheckCircle },
  revision_requested: { label: 'Revision Requested', color: 'warning', icon: AlertCircle },
  rejected: { label: 'Rejected', color: 'destructive', icon: XCircle },
  expired: { label: 'Expired', color: 'secondary', icon: Clock },
}

export default function TreatmentPlans() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const filteredPlans = mockPlans.filter((plan) =>
    plan.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.procedure.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const draftPlans = filteredPlans.filter((p) => p.status === 'draft')
  const sentPlans = filteredPlans.filter((p) => p.status === 'sent' || p.status === 'revision_requested')
  const completedPlans = filteredPlans.filter((p) => p.status === 'approved' || p.status === 'rejected')

  const PlanCard = ({ plan }: { plan: TreatmentPlan }) => {
    const status = statusConfig[plan.status]
    const StatusIcon = status.icon

    return (
      <div className="card-dashboard p-4 hover:border-primary/50 transition-colors">
        <div className="flex items-start gap-4">
          {!plan.isTemplate && (
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {plan.patientName.split(' ').map((n) => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          )}
          {plan.isTemplate && (
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {!plan.isTemplate && (
                <h3 className="font-semibold truncate">{plan.patientName}</h3>
              )}
              <Badge variant={status.color as any} className="gap-1 shrink-0">
                <StatusIcon className="h-3 w-3" />
                {status.label}
              </Badge>
              {plan.blockchainHash && (
                <Badge variant="blockchain" className="gap-1 shrink-0">
                  <Shield className="h-3 w-3" />
                  On-Chain
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">{plan.procedure}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                {formatCurrency(plan.totalCost)}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(plan.createdAt)}
              </span>
              <span>v{plan.version}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-xs text-muted-foreground">
              {getRelativeTime(plan.lastUpdated)}
            </span>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Eye className="h-4 w-4" />
              </Button>
              {plan.status === 'draft' && (
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              {plan.isTemplate && (
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Copy className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Treatment Plans</h1>
          <p className="text-muted-foreground">Create and manage treatment proposals</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/treatments/templates">
              <FileText className="h-4 w-4 mr-2" />
              Templates
            </Link>
          </Button>
          <Button asChild>
            <Link to="/treatments/create">
              <Plus className="h-4 w-4 mr-2" />
              Create Plan
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-secondary/10">
              <Edit className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{draftPlans.length}</p>
              <p className="text-sm text-muted-foreground">Drafts</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Send className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{sentPlans.length}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockPlans.filter((p) => p.status === 'approved').length}
              </p>
              <p className="text-sm text-muted-foreground">Approved</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockPlans.length}</p>
              <p className="text-sm text-muted-foreground">Total Plans</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search plans..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All Plans
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">{filteredPlans.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="drafts">
            Drafts
            {draftPlans.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">{draftPlans.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending Response
            {sentPlans.length > 0 && (
              <Badge variant="info" className="ml-2 h-5 px-1.5">{sentPlans.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-6">
          {filteredPlans.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No plans found</h3>
              <p className="text-muted-foreground mb-4">Create your first treatment plan</p>
              <Button asChild>
                <Link to="/treatments/create">Create Plan</Link>
              </Button>
            </div>
          ) : (
            filteredPlans.map((plan) => <PlanCard key={plan.id} plan={plan} />)
          )}
        </TabsContent>

        <TabsContent value="drafts" className="space-y-4 mt-6">
          {draftPlans.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Edit className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No drafts</h3>
              <p className="text-muted-foreground">All plans have been sent</p>
            </div>
          ) : (
            draftPlans.map((plan) => <PlanCard key={plan.id} plan={plan} />)
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {sentPlans.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <Send className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No pending plans</h3>
            </div>
          ) : (
            sentPlans.map((plan) => <PlanCard key={plan.id} plan={plan} />)
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4 mt-6">
          {completedPlans.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No completed plans</h3>
            </div>
          ) : (
            completedPlans.map((plan) => <PlanCard key={plan.id} plan={plan} />)
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-4 mt-6">
          {mockTemplates.map((template) => <PlanCard key={template.id} plan={template} />)}
        </TabsContent>
      </Tabs>
    </div>
  )
}
