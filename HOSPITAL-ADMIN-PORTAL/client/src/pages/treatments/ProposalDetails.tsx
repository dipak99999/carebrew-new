import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Download,
  Send,
  Edit,
  User,
  Stethoscope,
  Calendar,
  DollarSign,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'
import { useTreatmentProposal, useApproveProposal, useRejectProposal } from '@/hooks/useTreatments'
import { usePatient } from '@/hooks/usePatients'
import { useDoctor } from '@/hooks/useDoctors'
import { toast } from 'sonner'

const statusConfig = {
  pending_review: { label: 'Pending Review', className: 'bg-warning/15 text-warning', icon: Clock },
  in_review: { label: 'In Review', className: 'bg-info/15 text-info', icon: FileText },
  approved: { label: 'Approved', className: 'bg-success/15 text-success', icon: CheckCircle },
  rejected: { label: 'Rejected', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const priorityConfig = {
  emergency: { label: 'Emergency', className: 'bg-destructive/15 text-destructive' },
  urgent: { label: 'Urgent', className: 'bg-warning/15 text-warning' },
  routine: { label: 'Routine', className: 'bg-muted text-muted-foreground' },
}

export default function ProposalDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [rejectReason, setRejectReason] = useState('')

  // Fetch proposal data
  const { data: proposal, isLoading, error } = useTreatmentProposal(id || '')
  const { data: patient } = usePatient(proposal?.patientId || '')
  const { data: doctor } = useDoctor(proposal?.proposedByDoctorId || '')

  // Mutations
  const approveProposalMutation = useApproveProposal()
  const rejectProposalMutation = useRejectProposal()

  // Handle error
  if (error) {
    toast.error('Failed to load proposal details')
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Show not found state
  if (!proposal) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <FileText className="h-12 w-12 text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Proposal not found</p>
        <Button className="mt-4" onClick={() => navigate('/treatments')}>
          Back to Proposals
        </Button>
      </div>
    )
  }

  const StatusIcon = statusConfig[proposal.status as keyof typeof statusConfig]?.icon || Clock

  const handleApprove = async () => {
    await approveProposalMutation.mutateAsync(proposal.id)
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason')
      return
    }
    await rejectProposalMutation.mutateAsync({ id: proposal.id, reason: rejectReason })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">Proposal {proposal.proposalNumber}</h1>
            <Badge className={cn('gap-1', statusConfig[proposal.status as keyof typeof statusConfig]?.className || 'bg-muted text-muted-foreground')}>
              <StatusIcon className="h-3 w-3" />
              {statusConfig[proposal.status as keyof typeof statusConfig]?.label || proposal.status}
            </Badge>
            <Badge className={cn(priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.className || 'bg-muted text-muted-foreground')}>
              {priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.label || proposal.urgencyLevel} Priority
            </Badge>
          </div>
          <p className="text-muted-foreground">{proposal.treatmentName}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button>
            <Send className="h-4 w-4 mr-2" />
            Send to Patient
          </Button>
        </div>
      </div>

      {/* Quick Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Patient</p>
                <p className="font-semibold">
                  {patient ? `${patient.firstName} ${patient.lastName}` : proposal.patientId}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <Stethoscope className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Doctor</p>
                <p className="font-semibold">
                  {doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : proposal.proposedByDoctorId || 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Calendar className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Valid Until</p>
                <p className="font-semibold">
                  {proposal.validUntil ? formatDate(proposal.validUntil) : 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Cost</p>
                <p className="font-semibold">{formatCurrency(proposal.estimatedCost)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="costs">Cost Breakdown</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Treatment Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Treatment Type</p>
                  <p className="font-medium">{proposal.treatmentName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm">{proposal.description}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estimated Duration</p>
                  <p className="font-medium">{proposal.estimatedDuration} days</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Urgency Level</p>
                  <Badge className={cn(priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.className || 'bg-muted text-muted-foreground')}>
                    {priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.label || proposal.urgencyLevel}
                  </Badge>
                </div>
                {proposal.notes && (
                  <div>
                    <p className="text-sm text-muted-foreground">Notes</p>
                    <p className="text-sm">{proposal.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Patient Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {patient ? (
                  <>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>{getInitials(`${patient.firstName} ${patient.lastName}`)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{patient.firstName} {patient.lastName}</p>
                        <p className="text-sm text-muted-foreground">{patient.patientNumber}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="text-sm">{patient.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="text-sm">{patient.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Country</p>
                        <p className="text-sm">{patient.country}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Blood Group</p>
                        <p className="text-sm">{patient.bloodGroup || 'N/A'}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="costs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cost Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {proposal.costBreakdown ? (
                  <>
                    {proposal.costBreakdown.baseTreatment && (
                      <div className="flex justify-between py-2 border-b">
                        <span>Base Treatment</span>
                        <span className="font-medium">{formatCurrency(proposal.costBreakdown.baseTreatment)}</span>
                      </div>
                    )}

                    {proposal.costBreakdown.additionalServices?.length > 0 && (
                      <>
                        <div className="pt-2">
                          <p className="font-medium text-muted-foreground">Additional Services</p>
                        </div>
                        {proposal.costBreakdown.additionalServices.map((service: any, index: number) => (
                          <div key={index} className="flex justify-between py-2 border-b">
                            <span>{service.name}</span>
                            <span className="font-medium">{formatCurrency(service.cost)}</span>
                          </div>
                        ))}
                      </>
                    )}

                    {proposal.costBreakdown.customItems?.length > 0 && (
                      <>
                        <div className="pt-2">
                          <p className="font-medium text-muted-foreground">Custom Items</p>
                        </div>
                        {proposal.costBreakdown.customItems.map((item: any, index: number) => (
                          <div key={index} className="flex justify-between py-2 border-b">
                            <span>{item.name}</span>
                            <span className="font-medium">{formatCurrency(item.cost)}</span>
                          </div>
                        ))}
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex justify-between py-2 border-b">
                    <span>Total Estimated Cost</span>
                    <span className="font-medium">{formatCurrency(proposal.estimatedCost)}</span>
                  </div>
                )}

                <div className="flex justify-between py-4 text-lg font-semibold">
                  <span>Total Estimate</span>
                  <span className="text-primary">{formatCurrency(proposal.estimatedCost)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Proposal Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="flex gap-4 pb-6">
                  <div className="relative flex flex-col items-center">
                    <div className="h-3 w-3 rounded-full bg-primary"></div>
                    {proposal.approvedDate && (
                      <div className="absolute top-3 w-px h-full bg-border"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-2">
                    <p className="font-medium">Proposal Created</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(proposal.createdAt)}
                    </p>
                  </div>
                </div>

                {proposal.status === 'approved' && proposal.approvedDate && (
                  <div className="flex gap-4 pb-6">
                    <div className="relative flex flex-col items-center">
                      <div className="h-3 w-3 rounded-full bg-success"></div>
                    </div>
                    <div className="flex-1 pb-2">
                      <p className="font-medium">Proposal Approved</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(proposal.approvedDate)}
                        {proposal.approvedByDoctorId && ` • Doctor ${proposal.approvedByDoctorId}`}
                      </p>
                    </div>
                  </div>
                )}

                {proposal.status === 'rejected' && proposal.rejectionReason && (
                  <div className="flex gap-4 pb-6">
                    <div className="relative flex flex-col items-center">
                      <div className="h-3 w-3 rounded-full bg-destructive"></div>
                    </div>
                    <div className="flex-1 pb-2">
                      <p className="font-medium">Proposal Rejected</p>
                      <p className="text-sm text-muted-foreground">{proposal.rejectionReason}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notes & Comments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {proposal.notes && (
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm">{proposal.notes}</p>
                </div>
              )}

              {!proposal.notes && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No notes available for this proposal
                </p>
              )}

              <div className="pt-4 border-t">
                <Textarea placeholder="Add a note..." rows={3} className="mb-2" />
                <Button>Add Note</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Actions */}
      {(proposal.status === 'pending_review' || proposal.status === 'in_review') && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Approval Actions</p>
                  <p className="text-sm text-muted-foreground">
                    Review and take action on this proposal
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="text-destructive border-destructive hover:bg-destructive/10"
                    onClick={handleReject}
                    disabled={rejectProposalMutation.isPending}
                  >
                    {rejectProposalMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    Reject
                  </Button>
                  <Button
                    className="bg-success hover:bg-success/90"
                    onClick={handleApprove}
                    disabled={approveProposalMutation.isPending}
                  >
                    {approveProposalMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Approve
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Rejection Reason (required for rejection)</Label>
                <Textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={2}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rejected status info */}
      {proposal.status === 'rejected' && proposal.rejectionReason && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 text-destructive mt-0.5" />
              <div>
                <p className="font-medium text-destructive">Proposal Rejected</p>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-medium">Reason:</span> {proposal.rejectionReason}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approved status info */}
      {proposal.status === 'approved' && (
        <Card className="border-success/50 bg-success/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-success mt-0.5" />
              <div>
                <p className="font-medium text-success">Proposal Approved</p>
                <p className="text-sm text-muted-foreground mt-1">
                  This proposal has been approved and is ready to proceed.
                  {proposal.approvedDate && ` Approved on ${formatDate(proposal.approvedDate)}`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
