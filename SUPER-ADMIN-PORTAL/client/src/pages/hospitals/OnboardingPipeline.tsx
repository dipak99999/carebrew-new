import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  FileText,
  MapPin,
  Users,
  Eye,
} from 'lucide-react'

// Mock onboarding pipeline data
const pipelineStages = [
  { name: 'Application', count: 12, color: 'bg-info' },
  { name: 'Document Review', count: 8, color: 'bg-warning' },
  { name: 'Verification', count: 5, color: 'bg-primary' },
  { name: 'Contract', count: 3, color: 'bg-secondary' },
  { name: 'Integration', count: 2, color: 'bg-success' },
]

const hospitalApplications = [
  {
    id: '1',
    name: 'Bumrungrad International',
    location: 'Bangkok, Thailand',
    stage: 'Document Review',
    progress: 40,
    submittedAt: '2024-03-01',
    specialties: ['Cardiology', 'Oncology', 'Orthopedics'],
    beds: 580,
    assignedTo: 'John Doe',
  },
  {
    id: '2',
    name: 'Fortis Healthcare',
    location: 'New Delhi, India',
    stage: 'Verification',
    progress: 60,
    submittedAt: '2024-02-28',
    specialties: ['Neurology', 'Transplants', 'Cardiology'],
    beds: 1200,
    assignedTo: 'Jane Smith',
  },
  {
    id: '3',
    name: 'Cleveland Clinic Abu Dhabi',
    location: 'Abu Dhabi, UAE',
    stage: 'Application',
    progress: 20,
    submittedAt: '2024-03-05',
    specialties: ['Multi-specialty'],
    beds: 364,
    assignedTo: 'Unassigned',
  },
  {
    id: '4',
    name: 'Gleneagles Hospital',
    location: 'Singapore',
    stage: 'Contract',
    progress: 80,
    submittedAt: '2024-02-20',
    specialties: ['Oncology', 'Cardiology'],
    beds: 270,
    assignedTo: 'Mike Johnson',
  },
]

const stats = {
  totalApplications: 30,
  avgProcessingTime: '14 days',
  approvalRate: '78%',
  pendingReview: 8,
}

export default function OnboardingPipeline() {
  const getStageBadge = (stage: string) => {
    switch (stage) {
      case 'Application':
        return <Badge variant="info">Application</Badge>
      case 'Document Review':
        return <Badge variant="warning">Document Review</Badge>
      case 'Verification':
        return <Badge>Verification</Badge>
      case 'Contract':
        return <Badge variant="secondary">Contract</Badge>
      case 'Integration':
        return <Badge variant="success">Integration</Badge>
      default:
        return <Badge>{stage}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hospital Onboarding</h1>
          <p className="text-muted-foreground">
            Track and manage hospital onboarding applications
          </p>
        </div>
        <Button>
          <Building2 className="h-4 w-4 mr-2" />
          Add Hospital
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalApplications}</p>
                <p className="text-xs text-muted-foreground">Total Applications</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <Clock className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.avgProcessingTime}</p>
                <p className="text-xs text-muted-foreground">Avg Processing</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.approvalRate}</p>
                <p className="text-xs text-muted-foreground">Approval Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <FileText className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pendingReview}</p>
                <p className="text-xs text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Stages */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            {pipelineStages.map((stage, index) => (
              <div key={stage.name} className="flex-1 relative">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full ${stage.color} text-white font-bold text-xl mb-2`}
                  >
                    {stage.count}
                  </div>
                  <p className="text-sm font-medium text-center">{stage.name}</p>
                </div>
                {index < pipelineStages.length - 1 && (
                  <ArrowRight className="absolute top-6 -right-4 h-5 w-5 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {hospitalApplications.map((hospital) => (
              <div
                key={hospital.id}
                className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="text-sm bg-primary/10 text-primary">
                      {hospital.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{hospital.name}</h3>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {hospital.location}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        {hospital.beds} beds
                      </span>
                    </div>
                    <div className="flex gap-1 mt-2">
                      {hospital.specialties.slice(0, 3).map((spec) => (
                        <Badge key={spec} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    {getStageBadge(hospital.stage)}
                    <div className="mt-2 w-32">
                      <Progress value={hospital.progress} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        {hospital.progress}% complete
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
