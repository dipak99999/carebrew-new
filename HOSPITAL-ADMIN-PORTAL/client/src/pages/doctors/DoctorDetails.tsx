import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  Star,
  Users,
  DollarSign,
  Award,
  Calendar,
  Edit,
  MessageSquare,
  BarChart,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { cn, formatCurrency, formatDate, getInitials } from '@/lib/utils'

// Mock doctor data
const mockDoctor = {
  id: 'DOC-001',
  name: 'Dr. Sarah Chen',
  email: 'sarah.chen@hospital.com',
  phone: '+1 555-987-6543',
  specialty: 'Cardiology',
  subspecialties: ['Interventional Cardiology', 'Heart Failure', 'Electrophysiology'],
  experience: 15,
  registrationNumber: 'MRN-12345',
  qualifications: ['MD', 'FACC', 'FSCAI'],
  languages: ['English', 'Mandarin', 'Spanish'],
  bio: 'Dr. Sarah Chen is a board-certified cardiologist with over 15 years of experience in interventional cardiology. She specializes in complex coronary interventions and structural heart disease.',
  rating: 4.9,
  totalPatients: 324,
  consultationFee: 200,
  status: 'active',
  verified: true,
  joinedDate: '2020-03-15',
  performance: {
    patientsThisMonth: 28,
    revenue: 85000,
    satisfaction: 96,
    treatmentSuccess: 98,
  },
  recentPatients: [
    { id: 'PAT-001', name: 'John Smith', procedure: 'Cardiac Stenting', date: '2024-01-20' },
    { id: 'PAT-002', name: 'Maria Garcia', procedure: 'Angioplasty', date: '2024-01-18' },
    { id: 'PAT-003', name: 'Ahmed Hassan', procedure: 'Pacemaker Implant', date: '2024-01-15' },
  ],
  credentials: [
    { type: 'Medical License', status: 'verified', expiry: '2025-06-30' },
    { type: 'Board Certification', status: 'verified', expiry: '2026-12-31' },
    { type: 'Malpractice Insurance', status: 'verified', expiry: '2024-12-31' },
  ],
}

export default function DoctorDetails() {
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
          <h1 className="text-2xl font-bold">Doctor Profile</h1>
          <p className="text-muted-foreground">View and manage doctor information</p>
        </div>
        <Button variant="outline">
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
        <Button>
          <MessageSquare className="h-4 w-4 mr-2" />
          Message
        </Button>
      </div>

      {/* Profile Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-2xl">{getInitials(mockDoctor.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">{mockDoctor.name}</h2>
                    {mockDoctor.verified && (
                      <Badge variant="verified">Verified</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">{mockDoctor.specialty}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-warning fill-warning" />
                  <span className="text-xl font-bold">{mockDoctor.rating}</span>
                  <span className="text-muted-foreground">({mockDoctor.totalPatients} patients)</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {mockDoctor.subspecialties.map((sub, index) => (
                  <Badge key={index} variant="outline">{sub}</Badge>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {mockDoctor.email}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {mockDoctor.phone}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  Joined {formatDate(mockDoctor.joinedDate)}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Patients This Month</p>
                <p className="text-2xl font-bold">{mockDoctor.performance.patientsThisMonth}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Revenue This Month</p>
                <p className="text-2xl font-bold">{formatCurrency(mockDoctor.performance.revenue)}</p>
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
                <p className="text-sm text-muted-foreground">Satisfaction Rate</p>
                <p className="text-2xl font-bold">{mockDoctor.performance.satisfaction}%</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Star className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Treatment Success</p>
                <p className="text-2xl font-bold">{mockDoctor.performance.treatmentSuccess}%</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Award className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="patients">Patients</TabsTrigger>
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{mockDoctor.bio}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Experience</span>
                  <span className="font-medium">{mockDoctor.experience} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Registration #</span>
                  <span className="font-medium">{mockDoctor.registrationNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Consultation Fee</span>
                  <span className="font-medium">{formatCurrency(mockDoctor.consultationFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Languages</span>
                  <span className="font-medium">{mockDoctor.languages.join(', ')}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="patients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Patients</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockDoctor.recentPatients.map((patient) => (
                  <div key={patient.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>{getInitials(patient.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{patient.name}</p>
                        <p className="text-sm text-muted-foreground">{patient.procedure}</p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">{formatDate(patient.date)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credentials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Verified Credentials</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockDoctor.credentials.map((cred, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{cred.type}</p>
                        <p className="text-xs text-muted-foreground">Expires: {formatDate(cred.expiry)}</p>
                      </div>
                    </div>
                    <Badge variant="success">Verified</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Patient Satisfaction</span>
                  <span className="text-sm font-medium">{mockDoctor.performance.satisfaction}%</span>
                </div>
                <Progress value={mockDoctor.performance.satisfaction} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Treatment Success Rate</span>
                  <span className="text-sm font-medium">{mockDoctor.performance.treatmentSuccess}%</span>
                </div>
                <Progress value={mockDoctor.performance.treatmentSuccess} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
