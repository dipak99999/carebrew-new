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
  Loader2,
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
import { useTreatmentProposals } from '@/hooks/useTreatments'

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
  emergency: { label: 'Emergency', className: 'bg-destructive/15 text-destructive' },
  urgent: { label: 'Urgent', className: 'bg-warning/15 text-warning' },
  routine: { label: 'Routine', className: 'bg-muted text-muted-foreground' },
}

// Helper function to calculate days in stage
const getDaysInStage = (date: string) => {
  const now = new Date()
  const created = new Date(date)
  const diff = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

export default function ApprovalPipeline() {
  const navigate = useNavigate()

  // Fetch proposals for each status
  const { data: pendingReviewData, isLoading: loadingPendingReview } = useTreatmentProposals({ status: 'pending_review' })
  const { data: inReviewData, isLoading: loadingInReview } = useTreatmentProposals({ status: 'in_review' })
  const { data: pendingPatientData, isLoading: loadingPendingPatient } = useTreatmentProposals({ status: 'pending_patient' })
  const { data: approvedData, isLoading: loadingApproved } = useTreatmentProposals({ status: 'approved' })

  const isLoading = loadingPendingReview || loadingInReview || loadingPendingPatient || loadingApproved

  const pipelineData = {
    pending_review: (() => { const d = pendingReviewData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })(),
    in_review: (() => { const d = inReviewData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })(),
    pending_patient: (() => { const d = pendingPatientData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })(),
    approved: (() => { const d = approvedData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })(),
  }

  const totalValue = Object.values(pipelineData)
    .flat()
    .reduce((sum, p) => sum + p.estimatedCost, 0)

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
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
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
                    {proposals.map((proposal) => {
                      const daysInStage = getDaysInStage(proposal.createdAt)
                      return (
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
                                    {proposal.patientId.substring(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm">{proposal.patientId}</p>
                                  <p className="text-xs text-muted-foreground">{proposal.proposalNumber}</p>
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

                            <p className="text-sm font-medium mb-2">{proposal.treatmentName}</p>

                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                              <span>{proposal.proposedByDoctorId || 'N/A'}</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <Badge
                                className={cn(
                                  'text-xs',
                                  priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.className || 'bg-muted text-muted-foreground'
                                )}
                              >
                                {priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.label || proposal.urgencyLevel}
                              </Badge>
                              <span className="font-semibold text-sm">
                                {formatCurrency(proposal.estimatedCost)}
                              </span>
                            </div>

                            <div className="mt-3 pt-3 border-t">
                              <p className="text-xs text-muted-foreground">
                                {daysInStage} day{daysInStage !== 1 ? 's' : ''} in this stage
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}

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
      )}
    </div>
  )
}
