import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  FileText,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Eye,
  Send,
  DollarSign,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn, formatCurrency, getInitials } from '@/lib/utils'

// Mock pipeline data
const pipelineData = {
  pending_review: [
    {
      id: 'PROP-001',
      patient: 'John Smith',
      treatment: 'Cardiac Bypass Surgery',
      doctor: 'Dr. Sarah Chen',
      cost: 45000,
      priority: 'high',
      daysInStage: 2,
    },
    {
      id: 'PROP-005',
      patient: 'Raj Patel',
      treatment: 'Cardiac Stenting',
      doctor: 'Dr. Sarah Chen',
      cost: 18000,
      priority: 'high',
      daysInStage: 1,
    },
  ],
  in_review: [
    {
      id: 'PROP-003',
      patient: 'Ahmed Hassan',
      treatment: 'Hip Replacement',
      doctor: 'Dr. Emily Watson',
      cost: 32000,
      priority: 'medium',
      daysInStage: 3,
    },
  ],
  pending_patient: [
    {
      id: 'PROP-006',
      patient: 'Maria Garcia',
      treatment: 'Knee Replacement',
      doctor: 'Dr. Michael Patel',
      cost: 28000,
      priority: 'medium',
      daysInStage: 5,
    },
  ],
  approved: [
    {
      id: 'PROP-002',
      patient: 'Sophie Mueller',
      treatment: 'Total Knee Replacement',
      doctor: 'Dr. Michael Patel',
      cost: 28000,
      priority: 'medium',
      daysInStage: 1,
    },
  ],
}

const stageConfig = {
  pending_review: {
    title: 'Pending Review',
    icon: Clock,
    color: 'text-warning',
    bgColor: 'bg-warning/10',
    borderColor: 'border-warning/30',
  },
  in_review: {
    title: 'In Review',
    icon: FileText,
    color: 'text-info',
    bgColor: 'bg-info/10',
    borderColor: 'border-info/30',
  },
  pending_patient: {
    title: 'Pending Patient',
    icon: Send,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/30',
  },
  approved: {
    title: 'Approved',
    icon: CheckCircle,
    color: 'text-success',
    bgColor: 'bg-success/10',
    borderColor: 'border-success/30',
  },
}

const priorityConfig = {
  high: { label: 'High', className: 'bg-destructive/15 text-destructive' },
  medium: { label: 'Medium', className: 'bg-warning/15 text-warning' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
}

export default function ApprovalPipeline() {
  const navigate = useNavigate()

  const totalValue = Object.values(pipelineData)
    .flat()
    .reduce((sum, p) => sum + p.cost, 0)

  const totalProposals = Object.values(pipelineData).flat().length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Approval Pipeline</h1>
          <p className="text-muted-foreground">Track treatment proposals through the approval process</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total in Pipeline</p>
                <p className="text-2xl font-bold">{totalProposals}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pipeline Value</p>
                <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold">{pipelineData.pending_review.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved This Week</p>
                <p className="text-2xl font-bold">{pipelineData.approved.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Board */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {(Object.keys(stageConfig) as Array<keyof typeof stageConfig>).map((stage) => {
          const config = stageConfig[stage]
          const proposals = pipelineData[stage]
          const StageIcon = config.icon

          return (
            <div key={stage} className="space-y-3">
              {/* Stage Header */}
              <div className={cn('p-3 rounded-lg', config.bgColor)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StageIcon className={cn('h-4 w-4', config.color)} />
                    <span className="font-medium">{config.title}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {proposals.length}
                  </Badge>
                </div>
              </div>

              {/* Stage Cards */}
              <ScrollArea className="h-[calc(100vh-380px)]">
                <div className="space-y-3 pr-2">
                  {proposals.map((proposal) => (
                    <Card
                      key={proposal.id}
                      className={cn(
                        'cursor-pointer hover:shadow-md transition-shadow border-l-4',
                        config.borderColor
                      )}
                      onClick={() => navigate(`/treatments/${proposal.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {getInitials(proposal.patient)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{proposal.patient}</p>
                              <p className="text-xs text-muted-foreground">{proposal.id}</p>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreHorizontal className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation()
                                  navigate(`/treatments/${proposal.id}`)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <p className="text-sm font-medium mb-2">{proposal.treatment}</p>

                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                          <span>{proposal.doctor}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <Badge
                            className={cn(
                              'text-xs',
                              priorityConfig[proposal.priority as keyof typeof priorityConfig].className
                            )}
                          >
                            {priorityConfig[proposal.priority as keyof typeof priorityConfig].label}
                          </Badge>
                          <span className="font-semibold text-sm">
                            {formatCurrency(proposal.cost)}
                          </span>
                        </div>

                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs text-muted-foreground">
                            {proposal.daysInStage} day{proposal.daysInStage !== 1 ? 's' : ''} in this stage
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {proposals.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No proposals in this stage
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )
        })}
      </div>
    </div>
  )
}
