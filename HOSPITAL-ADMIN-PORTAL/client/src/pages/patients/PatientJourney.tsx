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
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn, formatDate, formatDateTime, getInitials } from '@/lib/utils'

// Mock journey data
const mockJourney = {
  patient: {
    id: 'PAT-001',
    name: 'John Smith',
    procedure: 'Cardiac Bypass Surgery',
    doctor: 'Dr. Sarah Chen',
  },
  currentStage: 'treatment',
  stages: [
    {
      id: 'inquiry',
      name: 'Inquiry',
      status: 'completed',
      date: '2024-01-05T10:30:00',
      description: 'Initial inquiry received via website',
    },
    {
      id: 'proposal',
      name: 'Proposal',
      status: 'completed',
      date: '2024-01-07T14:00:00',
      description: 'Treatment proposal sent and accepted',
    },
    {
      id: 'admission',
      name: 'Admission',
      status: 'completed',
      date: '2024-01-15T09:00:00',
      description: 'Patient admitted to Room 302',
    },
    {
      id: 'treatment',
      name: 'Treatment',
      status: 'in_progress',
      date: '2024-01-16T08:00:00',
      description: 'Surgery in progress',
    },
    {
      id: 'discharge',
      name: 'Discharge',
      status: 'pending',
      date: null,
      description: 'Expected discharge after recovery',
    },
    {
      id: 'follow_up',
      name: 'Follow-up',
      status: 'pending',
      date: null,
      description: 'Post-treatment follow-up scheduled',
    },
  ],
  timeline: [
    {
      id: 1,
      type: 'inquiry',
      title: 'Initial Inquiry Received',
      description: 'Patient submitted inquiry for cardiac surgery consultation',
      date: '2024-01-05T10:30:00',
      icon: MessageSquare,
    },
    {
      id: 2,
      type: 'contact',
      title: 'First Contact Made',
      description: 'Hospital coordinator contacted patient via phone',
      date: '2024-01-05T14:00:00',
      icon: User,
    },
    {
      id: 3,
      type: 'document',
      title: 'Medical Records Received',
      description: 'Patient uploaded CT scan and medical history',
      date: '2024-01-06T09:15:00',
      icon: FileText,
    },
    {
      id: 4,
      type: 'proposal',
      title: 'Treatment Proposal Sent',
      description: 'Comprehensive treatment plan sent to patient',
      date: '2024-01-07T11:30:00',
      icon: FileText,
    },
    {
      id: 5,
      type: 'acceptance',
      title: 'Proposal Accepted',
      description: 'Patient accepted treatment proposal and made deposit',
      date: '2024-01-08T16:45:00',
      icon: CheckCircle,
    },
    {
      id: 6,
      type: 'payment',
      title: 'Deposit Received',
      description: 'Initial deposit of $10,000 received',
      date: '2024-01-08T17:00:00',
      icon: DollarSign,
    },
    {
      id: 7,
      type: 'admission',
      title: 'Patient Admitted',
      description: 'Admitted to Room 302 - Deluxe Suite',
      date: '2024-01-15T09:00:00',
      icon: Bed,
    },
    {
      id: 8,
      type: 'treatment',
      title: 'Pre-Surgery Assessment',
      description: 'All pre-operative tests completed successfully',
      date: '2024-01-15T14:00:00',
      icon: Stethoscope,
    },
    {
      id: 9,
      type: 'treatment',
      title: 'Surgery Started',
      description: 'Cardiac bypass surgery commenced',
      date: '2024-01-16T08:00:00',
      icon: Stethoscope,
    },
  ],
}

const stageIcons = {
  inquiry: MessageSquare,
  proposal: FileText,
  admission: Bed,
  treatment: Stethoscope,
  discharge: CheckCircle,
  follow_up: Calendar,
}

const statusColors = {
  completed: 'bg-success text-white',
  in_progress: 'bg-primary text-white',
  pending: 'bg-muted text-muted-foreground',
}

export default function PatientJourney() {
  const { id } = useParams()
  const navigate = useNavigate()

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
              <AvatarFallback className="text-xl">{getInitials(mockJourney.patient.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold">{mockJourney.patient.name}</h2>
              <p className="text-muted-foreground">{mockJourney.patient.procedure}</p>
              <p className="text-sm text-muted-foreground">Assigned to {mockJourney.patient.doctor}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Journey Stages */}
      <Card>
        <CardHeader>
          <CardTitle>Journey Stages</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-5 left-0 right-0 h-1 bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: '50%' }}
              />
            </div>

            {/* Stages */}
            <div className="relative flex justify-between">
              {mockJourney.stages.map((stage, index) => {
                const Icon = stageIcons[stage.id as keyof typeof stageIcons]
                return (
                  <div key={stage.id} className="flex flex-col items-center">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center z-10',
                        statusColors[stage.status as keyof typeof statusColors]
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="mt-2 text-sm font-medium">{stage.name}</span>
                    {stage.date && (
                      <span className="text-xs text-muted-foreground">
                        {formatDate(stage.date)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

            {/* Timeline Items */}
            <div className="space-y-6">
              {mockJourney.timeline.map((item, index) => (
                <div key={item.id} className="relative flex gap-4 pl-12">
                  {/* Icon */}
                  <div className="absolute left-0 w-10 h-10 rounded-full bg-card border-2 border-primary flex items-center justify-center">
                    <item.icon className="h-4 w-4 text-primary" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(item.date)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
