import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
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
  Copy,
  History,
  Filter,
  User,
  TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type PlanStatus = 'draft' | 'sent' | 'approved' | 'revision_requested' | 'rejected'

interface TreatmentPlan {
  id: string
  patientName: string
  patientId: string
  procedure: string
  status: PlanStatus
  totalCost: number
  estimatedDuration: string
  createdAt: string
  updatedAt: string
  sentAt?: string
  version: number
  blockchainVerified: boolean
  revisionNotes?: string
  approvedAt?: string
  isTemplate?: boolean
}

const statusConfig = {
  draft: { label: 'Draft', color: 'border-secondary bg-secondary/10 text-secondary-foreground', icon: Edit },
  sent: { label: 'Awaiting Response', color: 'border-info bg-info/10 text-info', icon: Send },
  approved: { label: 'Approved', color: 'border-success bg-success/10 text-success', icon: CheckCircle },
  revision_requested: {
    label: 'Revision Requested',
    color: 'border-warning bg-warning/10 text-warning',
    icon: AlertCircle,
  },
  rejected: { label: 'Rejected', color: 'border-destructive bg-destructive/10 text-destructive', icon: XCircle },
}

// Mock data
const mockPlans: TreatmentPlan[] = [
  {
    id: '1',
    patientName: 'Sarah Johnson',
    patientId: 'PT-2024-001',
    procedure: 'Knee Replacement Surgery',
    status: 'draft',
    totalCost: 45000,
    estimatedDuration: '3-4 weeks',
    createdAt: '2024-03-26',
    updatedAt: '2024-03-26',
    version: 1,
    blockchainVerified: false,
  },
  {
    id: '2',
    patientName: 'Michael Chen',
    patientId: 'PT-2024-002',
    procedure: 'Cardiac Bypass Surgery',
    status: 'sent',
    totalCost: 85000,
    estimatedDuration: '6-8 weeks',
    createdAt: '2024-03-24',
    updatedAt: '2024-03-25',
    sentAt: '2024-03-25',
    version: 2,
    blockchainVerified: true,
  },
  {
    id: '3',
    patientName: 'Emma Davis',
    patientId: 'PT-2024-003',
    procedure: 'Spinal Fusion Surgery',
    status: 'revision_requested',
    totalCost: 62000,
    estimatedDuration: '4-5 weeks',
    createdAt: '2024-03-20',
    updatedAt: '2024-03-23',
    sentAt: '2024-03-21',
    version: 3,
    blockchainVerified: true,
    revisionNotes: 'Patient requests alternative pain management options',
  },
  {
    id: '4',
    patientName: 'James Wilson',
    patientId: 'PT-2024-004',
    procedure: 'Hip Replacement',
    status: 'approved',
    totalCost: 48000,
    estimatedDuration: '3 weeks',
    createdAt: '2024-03-15',
    updatedAt: '2024-03-18',
    sentAt: '2024-03-16',
    approvedAt: '2024-03-18',
    version: 2,
    blockchainVerified: true,
  },
  {
    id: '5',
    patientName: 'Olivia Martinez',
    patientId: 'PT-2024-005',
    procedure: 'Cataract Surgery',
    status: 'sent',
    totalCost: 12000,
    estimatedDuration: '1-2 weeks',
    createdAt: '2024-03-22',
    updatedAt: '2024-03-23',
    sentAt: '2024-03-23',
    version: 1,
    blockchainVerified: true,
  },
  {
    id: '6',
    patientName: 'David Brown',
    patientId: 'PT-2024-006',
    procedure: 'Hernia Repair',
    status: 'rejected',
    totalCost: 18000,
    estimatedDuration: '2 weeks',
    createdAt: '2024-03-10',
    updatedAt: '2024-03-14',
    sentAt: '2024-03-11',
    version: 1,
    blockchainVerified: false,
    revisionNotes: 'Patient opted for alternative treatment',
  },
]

const mockTemplates: TreatmentPlan[] = [
  {
    id: 't1',
    patientName: 'Cardiac Surgery Template',
    patientId: '',
    procedure: 'Standard Cardiac Bypass Procedure',
    status: 'draft',
    totalCost: 80000,
    estimatedDuration: '6-8 weeks',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15',
    version: 1,
    blockchainVerified: false,
    isTemplate: true,
  },
  {
    id: 't2',
    patientName: 'Orthopedic Surgery Template',
    patientId: '',
    procedure: 'Standard Joint Replacement',
    status: 'draft',
    totalCost: 45000,
    estimatedDuration: '3-4 weeks',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10',
    version: 1,
    blockchainVerified: false,
    isTemplate: true,
  },
]

export default function TreatmentPlans() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('all')

  // Calculate stats
  const stats = {
    total: mockPlans.length,
    drafts: mockPlans.filter((p) => p.status === 'draft').length,
    sent: mockPlans.filter((p) => p.status === 'sent' || p.status === 'revision_requested').length,
    approved: mockPlans.filter((p) => p.status === 'approved').length,
    templates: mockTemplates.length,
  }

  // Filter plans
  const filteredPlans = mockPlans.filter((plan) => {
    const matchesSearch =
      plan.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.procedure.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.patientId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || plan.status === statusFilter
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'drafts' && plan.status === 'draft') ||
      (activeTab === 'pending' && (plan.status === 'sent' || plan.status === 'revision_requested')) ||
      (activeTab === 'approved' && plan.status === 'approved') ||
      (activeTab === 'completed' && (plan.status === 'approved' || plan.status === 'rejected'))
    return matchesSearch && matchesStatus && matchesTab
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Treatment Plans</h1>
          <p className="text-muted-foreground mt-1">Create proposals with cost breakdowns and revision history</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <FileText className="h-4 w-4" />
            Templates
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Plan
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Plans</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">All treatment plans</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <ClipboardList className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Drafts</p>
                <p className="text-3xl font-bold mt-2">{stats.drafts}</p>
                <p className="text-xs text-secondary-foreground mt-1">In progress</p>
              </div>
              <div className="p-4 rounded-2xl bg-secondary/10">
                <Edit className="h-6 w-6 text-secondary-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Pending Response</p>
                <p className="text-3xl font-bold mt-2">{stats.sent}</p>
                <p className="text-xs text-info mt-1">Awaiting approval</p>
              </div>
              <div className="p-4 rounded-2xl bg-info/10">
                <Send className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-3xl font-bold mt-2">{stats.approved}</p>
                <p className="text-xs text-success mt-1">Ready to proceed</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Templates</p>
                <p className="text-3xl font-bold mt-2">{stats.templates}</p>
                <p className="text-xs text-muted-foreground mt-1">Reusable plans</p>
              </div>
              <div className="p-4 rounded-2xl bg-muted">
                <FileText className="h-6 w-6 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search plans, patients, or procedures..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Awaiting Response</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="revision_requested">Revision Requested</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Advanced Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs with Plans */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all" className="gap-2">
            All Plans
            <Badge variant="secondary" className="ml-1">
              {stats.total}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="drafts" className="gap-2">
            Drafts
            {stats.drafts > 0 && (
              <Badge variant="secondary" className="ml-1">
                {stats.drafts}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-2">
            Pending
            {stats.sent > 0 && (
              <Badge variant="secondary" className="ml-1 bg-info/20 text-info">
                {stats.sent}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved" className="gap-2">
            Approved
            <Badge variant="secondary" className="ml-1">
              {stats.approved}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            Templates
            <Badge variant="secondary" className="ml-1">
              {stats.templates}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* Treatment Plans Content */}
        <TabsContent value={activeTab} className="space-y-4">
          {activeTab === 'templates' ? (
            <div className="grid gap-4">
              {mockTemplates.map((template) => (
                <Card
                  key={template.id}
                  className="hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer"
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10">
                        <FileText className="h-8 w-8 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{template.patientName}</h3>
                          <Badge variant="outline" className="text-xs">
                            Template
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{template.procedure}</p>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Est. Cost</p>
                              <p className="font-semibold">${template.totalCost.toLocaleString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Duration</p>
                              <p className="font-medium">{template.estimatedDuration}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                          <Eye className="h-4 w-4" />
                          View
                        </Button>
                        <Button size="sm" className="gap-2">
                          <Copy className="h-4 w-4" />
                          Use Template
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredPlans.length === 0 ? (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No plans found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || statusFilter !== 'all'
                    ? 'Try adjusting your filters'
                    : 'Create your first treatment plan to get started'}
                </p>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Plan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredPlans.map((plan) => {
                const statusInfo = statusConfig[plan.status]
                const StatusIcon = statusInfo.icon

                return (
                  <Card
                    key={plan.id}
                    className="hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer"
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        {/* Patient Avatar */}
                        <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                          <AvatarFallback className="text-base font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                            {plan.patientName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          {/* Header */}
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-lg">{plan.patientName}</h3>
                                <Badge className={cn('text-xs border', statusInfo.color)}>
                                  <StatusIcon className="h-3 w-3 mr-1" />
                                  {statusInfo.label}
                                </Badge>
                                {plan.blockchainVerified && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs gap-1 border-primary text-primary"
                                  >
                                    <Shield className="h-3 w-3" />
                                    Verified
                                  </Badge>
                                )}
                                {plan.version > 1 && (
                                  <Badge variant="outline" className="text-xs gap-1">
                                    <History className="h-3 w-3" />
                                    v{plan.version}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1 font-medium">
                                  <User className="h-3 w-3" />
                                  {plan.patientId}
                                </span>
                                <span className="text-xs">•</span>
                                <span className="text-xs">{plan.procedure}</span>
                              </div>
                            </div>
                          </div>

                          {/* Plan Details */}
                          <div className="flex items-center gap-6 text-sm mb-3">
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-muted">
                                <DollarSign className="h-4 w-4 text-success" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Total Cost</p>
                                <p className="font-semibold text-base">${plan.totalCost.toLocaleString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-muted">
                                <Clock className="h-4 w-4 text-info" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Duration</p>
                                <p className="font-medium">{plan.estimatedDuration}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              <div>
                                <p className="text-xs text-muted-foreground">Created</p>
                                <p className="font-medium">
                                  {new Date(plan.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </p>
                              </div>
                            </div>
                            {plan.sentAt && (
                              <div className="flex items-center gap-1">
                                <Send className="h-3 w-3 text-muted-foreground" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Sent</p>
                                  <p className="font-medium">
                                    {new Date(plan.sentAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Revision Notes */}
                          {plan.revisionNotes && (
                            <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 mb-3">
                              <div className="flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 text-warning mt-0.5" />
                                <div>
                                  <p className="text-xs font-medium text-warning mb-1">Revision Notes:</p>
                                  <p className="text-sm">{plan.revisionNotes}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-3 border-t">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              {plan.approvedAt && (
                                <div className="flex items-center gap-1 text-success">
                                  <CheckCircle className="h-3 w-3" />
                                  <span>
                                    Approved on{' '}
                                    {new Date(plan.approvedAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" className="gap-2">
                                <Eye className="h-4 w-4" />
                                View
                              </Button>
                              {plan.status === 'draft' && (
                                <>
                                  <Button variant="outline" size="sm" className="gap-2">
                                    <Edit className="h-4 w-4" />
                                    Edit
                                  </Button>
                                  <Button size="sm" className="gap-2">
                                    <Send className="h-4 w-4" />
                                    Send for Approval
                                  </Button>
                                </>
                              )}
                              {plan.status === 'revision_requested' && (
                                <Button size="sm" className="gap-2">
                                  <Edit className="h-4 w-4" />
                                  Revise Plan
                                </Button>
                              )}
                              {plan.status === 'approved' && (
                                <Button size="sm" variant="outline" className="gap-2">
                                  <Copy className="h-4 w-4" />
                                  Duplicate
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
