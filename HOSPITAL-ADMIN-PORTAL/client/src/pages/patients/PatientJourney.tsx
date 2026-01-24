import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MessageSquare,
  FileText,
  CheckCircle,
  Clock,
  User,
  DollarSign,
  Bed,
  Stethoscope,
  Calendar,
  Loader2,
  AlertCircle,
  Activity,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn, formatDate, formatDateTime, getInitials } from '@/lib/utils'
import { usePatient, usePatientJourney } from '@/hooks/usePatients'

// Journey stage configuration
const stageIcons: Record<string, any> = {
  inquiry: MessageSquare,
  consultation_scheduled: Calendar,
  consultation_completed: CheckCircle,
  diagnosis: Stethoscope,
  treatment_proposal_sent: FileText,
  treatment_proposal_approved: CheckCircle,
  pre_treatment_preparation: Clock,
  treatment_in_progress: Activity,
  treatment_completed: CheckCircle,
  recovery: Bed,
  follow_up: Calendar,
  discharged: CheckCircle,
}

const stageLabels: Record<string, string> = {
  inquiry: 'Inquiry',
  consultation_scheduled: 'Consultation Scheduled',
  consultation_completed: 'Consultation Completed',
  diagnosis: 'Diagnosis',
  treatment_proposal_sent: 'Proposal Sent',
  treatment_proposal_approved: 'Proposal Approved',
  pre_treatment_preparation: 'Pre-Treatment',
  treatment_in_progress: 'Treatment',
  treatment_completed: 'Treatment Completed',
  recovery: 'Recovery',
  follow_up: 'Follow-up',
  discharged: 'Discharged',
}

const getStageIcon = (stage: string) => {
  return stageIcons[stage] || MessageSquare
}

const getStageLabel = (stage: string) => {
  return stageLabels[stage] || stage.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

export default function PatientJourney() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Fetch patient data
  const { data: patient, isLoading: isLoadingPatient } = usePatient(id || '')

  // Fetch patient journey stages
  const { data: journeyStages, isLoading: isLoadingJourney, error } = usePatientJourney(id || '')

  if (isLoadingPatient || isLoadingJourney) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !patient) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Patient Journey</h1>
          </div>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <p className="text-lg font-medium">Unable to load patient journey</p>
              <p className="text-sm text-muted-foreground mt-1">
                The patient you're looking for doesn't exist or has been removed.
              </p>
              <Button variant="outline" className="mt-4" onClick={() => navigate('/patients')}>
                Back to Patients
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const stages = journeyStages || []
  const currentStage = stages.find(s => !s.exitedAt)?.stage || patient.currentStage

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Patient Journey</h1>
          <p className="text-muted-foreground">Track patient progress from inquiry to follow-up</p>
        </div>
      </div>

      {/* Patient Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-xl">{getInitials(`${patient.firstName} ${patient.lastName}`)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{patient.firstName} {patient.lastName}</h2>
              <p className="text-muted-foreground">{patient.patientNumber}</p>
              <p className="text-sm text-muted-foreground">
                Current Stage: {getStageLabel(currentStage)}
              </p>
            </div>
            <Badge className="bg-primary/15 text-primary">
              {patient.status}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Journey Stages Overview */}
      {stages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Journey Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stages.map((stage, index) => {
                const Icon = getStageIcon(stage.stage)
                const isCompleted = !!stage.exitedAt
                const isCurrent = !stage.exitedAt

                return (
                  <div key={stage.id} className="flex items-start gap-3 p-3 rounded-lg border">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                      isCompleted ? 'bg-success text-white' : isCurrent ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                    )}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium">{getStageLabel(stage.stage)}</p>
                          <p className="text-sm text-muted-foreground">
                            Entered: {formatDateTime(stage.enteredAt)}
                          </p>
                          {stage.exitedAt && (
                            <p className="text-sm text-muted-foreground">
                              Exited: {formatDateTime(stage.exitedAt)}
                            </p>
                          )}
                          {stage.durationMinutes && (
                            <p className="text-xs text-muted-foreground">
                              Duration: {Math.floor(stage.durationMinutes / 60)}h {stage.durationMinutes % 60}m
                            </p>
                          )}
                        </div>
                        <Badge className={cn(
                          'flex-shrink-0',
                          isCompleted ? 'bg-success/15 text-success' : isCurrent ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                        )}>
                          {isCompleted ? 'Completed' : isCurrent ? 'Current' : 'Pending'}
                        </Badge>
                      </div>
                      {stage.notes && (
                        <p className="text-sm mt-2 text-muted-foreground">{stage.notes}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {stages.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No journey stages recorded yet</p>
              <p className="text-sm mt-1">Journey stages will appear here as the patient progresses</p>
            </div>
          ) : (
            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

              {/* Timeline Items */}
              <div className="space-y-6">
                {stages.map((stage, index) => {
                  const Icon = getStageIcon(stage.stage)
                  const isCompleted = !!stage.exitedAt

                  return (
                    <div key={stage.id} className="relative flex gap-4 pl-12">
                      {/* Icon */}
                      <div className={cn(
                        'absolute left-0 w-10 h-10 rounded-full border-2 flex items-center justify-center',
                        isCompleted ? 'bg-success border-success text-white' : 'bg-card border-primary text-primary'
                      )}>
                        <Icon className="h-4 w-4" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="font-semibold">{getStageLabel(stage.stage)}</p>
                            {stage.notes && (
                              <p className="text-sm text-muted-foreground mt-1">{stage.notes}</p>
                            )}
                            <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                              <span>Trigger: {stage.triggerType}</span>
                              {stage.associatedEntityType && (
                                <span>Related: {stage.associatedEntityType}</span>
                              )}
                              {stage.durationMinutes && (
                                <span>Duration: {Math.floor(stage.durationMinutes / 60)}h {stage.durationMinutes % 60}m</span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatDateTime(stage.enteredAt)}
                            </span>
                            {stage.exitedAt && (
                              <Badge variant="outline" className="text-xs">
                                Completed
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
