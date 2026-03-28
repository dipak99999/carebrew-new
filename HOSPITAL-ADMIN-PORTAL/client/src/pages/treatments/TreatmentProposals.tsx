import { useState } from 'react'
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  FileText,
  Activity,
  ClipboardList,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  UserPlus,
  Download,
  Upload,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

// Mock data for demonstration
const treatmentProposalsData = [
  {
    id: 'TP001',
    patientName: 'Sarah Johnson',
    patientId: 'P1001',
    procedure: 'Cardiac Bypass Surgery',
    proposedBy: 'Dr. Michael Chen',
    submittedDate: '2024-03-15',
    estimatedCost: 45000,
    status: 'pending',
    urgency: 'high',
    expectedDuration: '6-8 weeks',
  },
  {
    id: 'TP002',
    patientName: 'James Smith',
    patientId: 'P1002',
    procedure: 'Hip Replacement',
    proposedBy: 'Dr. Sarah Williams',
    submittedDate: '2024-03-20',
    estimatedCost: 32000,
    status: 'in_review',
    urgency: 'medium',
    expectedDuration: '4-6 weeks',
  },
  {
    id: 'TP003',
    patientName: 'Emily Davis',
    patientId: 'P1003',
    procedure: 'Spinal Fusion',
    proposedBy: 'Dr. Robert Brown',
    submittedDate: '2024-03-10',
    estimatedCost: 38000,
    status: 'approved',
    urgency: 'high',
    expectedDuration: '8-10 weeks',
  },
]

const approvalPipelineData = [
  {
    id: 'TP001',
    patientName: 'Sarah Johnson',
    procedure: 'Cardiac Bypass Surgery',
    currentStage: 'Medical Review',
    progress: 60,
    nextAction: 'Cost Approval',
    assignedTo: 'Dr. Michael Chen',
    daysInPipeline: 5,
  },
  {
    id: 'TP002',
    patientName: 'James Smith',
    procedure: 'Hip Replacement',
    currentStage: 'Initial Assessment',
    progress: 25,
    nextAction: 'Medical Review',
    assignedTo: 'Dr. Sarah Williams',
    daysInPipeline: 2,
  },
]

const treatmentTemplatesData = [
  {
    id: 'TT001',
    name: 'Standard Cardiac Care Package',
    category: 'Cardiology',
    procedures: ['Pre-op Assessment', 'Surgery', 'Post-op Care', '3-month Follow-up'],
    estimatedCost: 45000,
    duration: '8 weeks',
    usageCount: 24,
  },
  {
    id: 'TT002',
    name: 'Orthopedic Joint Replacement',
    category: 'Orthopedics',
    procedures: ['X-ray & MRI', 'Surgery', 'Physical Therapy', '6-month Follow-up'],
    estimatedCost: 32000,
    duration: '6 weeks',
    usageCount: 18,
  },
]

const costConfigurationData = [
  {
    procedure: 'Cardiac Bypass Surgery',
    baseCost: 25000,
    surgeonFee: 12000,
    hospitalFee: 8000,
    totalCost: 45000,
    insuranceCoverage: 80,
  },
  {
    procedure: 'Hip Replacement',
    baseCost: 18000,
    surgeonFee: 9000,
    hospitalFee: 5000,
    totalCost: 32000,
    insuranceCoverage: 75,
  },
]

export default function TreatmentProposals() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { label: string; className: string; icon: any }> = {
      pending: { label: 'Pending', className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', icon: Clock },
      in_review: { label: 'In Review', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20', icon: Activity },
      approved: { label: 'Approved', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', icon: CheckCircle },
      rejected: { label: 'Rejected', className: 'bg-red-500/10 text-red-600 border-red-500/20', icon: XCircle },
    }
    return configs[status] || configs.pending
  }

  const getUrgencyBadge = (urgency: string) => {
    const configs: Record<string, string> = {
      high: 'bg-red-500/10 text-red-600 border-red-500/20',
      medium: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
      low: 'bg-green-500/10 text-green-600 border-green-500/20',
    }
    return configs[urgency] || configs.medium
  }

  const stats = [
    {
      title: 'Total Proposals',
      value: '3',
      change: '+15%',
      trend: 'up',
      icon: FileText,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Pending Approval',
      value: '1',
      change: '-5%',
      trend: 'down',
      icon: Clock,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      title: 'In Review',
      value: '1',
      change: '+20%',
      trend: 'up',
      icon: Activity,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
    {
      title: 'Approved',
      value: '1',
      change: '+10%',
      trend: 'up',
      icon: CheckCircle,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
  ]

  return (
    <div className="space-y-6 p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Treatment Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage treatment proposals, approval pipeline, templates, and cost configuration
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            New Proposal
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <div className="flex items-center gap-1 text-xs">
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span className={stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}>
                      {stat.change}
                    </span>
                    <span className="text-muted-foreground">vs last month</span>
                  </div>
                </div>
                <div className={cn('p-3 rounded-xl', stat.bgColor)}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Treatment Proposals Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Treatment Proposals</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                View and manage all treatment proposals
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, procedure, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>

          {/* Proposals Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proposal ID</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Procedure</TableHead>
                  <TableHead>Proposed By</TableHead>
                  <TableHead>Submitted Date</TableHead>
                  <TableHead>Estimated Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {treatmentProposalsData.map((proposal) => {
                  const statusConfig = getStatusConfig(proposal.status)
                  const StatusIcon = statusConfig.icon
                  return (
                    <TableRow key={proposal.id}>
                      <TableCell className="font-medium">{proposal.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{proposal.patientName}</div>
                          <div className="text-xs text-muted-foreground">{proposal.patientId}</div>
                        </div>
                      </TableCell>
                      <TableCell>{proposal.procedure}</TableCell>
                      <TableCell className="text-muted-foreground">{proposal.proposedBy}</TableCell>
                      <TableCell className="text-muted-foreground">{proposal.submittedDate}</TableCell>
                      <TableCell className="font-medium">
                        ${proposal.estimatedCost.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1.5', statusConfig.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getUrgencyBadge(proposal.urgency)}>
                          {proposal.urgency.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Approval Pipeline Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Approval Pipeline</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Track proposals through approval stages
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proposal ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Procedure</TableHead>
                  <TableHead>Current Stage</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Next Action</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Days in Pipeline</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvalPipelineData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.id}</TableCell>
                    <TableCell>{item.patientName}</TableCell>
                    <TableCell>{item.procedure}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                        {item.currentStage}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-muted rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{item.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.nextAction}</TableCell>
                    <TableCell className="text-muted-foreground">{item.assignedTo}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.daysInPipeline} days</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Treatment Templates Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Treatment Templates</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Pre-configured treatment packages for common procedures
              </p>
            </div>
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Import Template
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {treatmentTemplatesData.map((template) => (
              <Card key={template.id} className="border-border/50 hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{template.name}</h3>
                        <Badge className="mt-1 bg-purple-500/10 text-purple-600 border-purple-500/20">
                          {template.category}
                        </Badge>
                      </div>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Included Procedures:</div>
                      <div className="flex flex-wrap gap-2">
                        {template.procedures.map((proc, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {proc}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div>
                        <div className="text-2xl font-bold">${template.estimatedCost.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Estimated Cost</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{template.duration}</div>
                        <div className="text-xs text-muted-foreground">Duration</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{template.usageCount}</div>
                        <div className="text-xs text-muted-foreground">Times Used</div>
                      </div>
                    </div>

                    <Button className="w-full" variant="outline">
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cost Configuration Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Cost Configuration</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Procedure pricing breakdown and configuration
              </p>
            </div>
            <Button variant="outline">
              <DollarSign className="h-4 w-4 mr-2" />
              Update Pricing
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {costConfigurationData.map((cost, idx) => (
              <Card key={idx} className="border-border/50">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{cost.procedure}</h3>
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        {cost.insuranceCoverage}% Covered
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Base Cost</span>
                        <span className="font-medium">${cost.baseCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Surgeon Fee</span>
                        <span className="font-medium">${cost.surgeonFee.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Hospital Fee</span>
                        <span className="font-medium">${cost.hospitalFee.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t">
                        <span className="font-semibold">Total Cost</span>
                        <span className="text-xl font-bold text-primary">
                          ${cost.totalCost.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <Button className="w-full" variant="outline" size="sm">
                      <Edit className="h-3 w-3 mr-2" />
                      Edit Configuration
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Edit({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  )
}
