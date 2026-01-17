import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  Globe,
  Calendar,
  User,
  FileText,
  DollarSign,
  MessageSquare,
  Edit,
  MoreHorizontal,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'

// Mock patient data
const mockPatient = {
  id: 'PAT-001',
  name: 'John Smith',
  email: 'john.smith@email.com',
  phone: '+1 555-123-4567',
  dateOfBirth: '1985-06-15',
  nationality: 'USA',
  address: '123 Main Street, New York, NY 10001',
  status: 'active',
  assignedDoctor: {
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
  },
  medicalHistory: [
    { condition: 'Hypertension', since: '2018' },
    { condition: 'Type 2 Diabetes', since: '2020' },
  ],
  treatments: [
    {
      id: 'TRT-001',
      procedure: 'Cardiac Bypass Surgery',
      date: '2024-02-15',
      status: 'scheduled',
      cost: 45000,
    },
  ],
  documents: [
    { name: 'Medical Report', type: 'PDF', uploadedAt: '2024-01-10' },
    { name: 'Insurance Card', type: 'Image', uploadedAt: '2024-01-08' },
    { name: 'CT Scan Results', type: 'PDF', uploadedAt: '2024-01-05' },
  ],
  invoices: [
    { id: 'INV-001', amount: 5000, status: 'paid', date: '2024-01-15' },
    { id: 'INV-002', amount: 2500, status: 'pending', date: '2024-01-20' },
  ],
  createdAt: '2024-01-05',
}

export default function PatientDetails() {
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
          <h1 className="text-2xl font-bold">Patient Details</h1>
          <p className="text-muted-foreground">View and manage patient information</p>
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

      {/* Patient Profile Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-2xl">{getInitials(mockPatient.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{mockPatient.name}</h2>
                  <p className="text-muted-foreground">{mockPatient.id}</p>
                </div>
                <Badge className="bg-success/15 text-success">Active</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {mockPatient.email}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {mockPatient.phone}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  {mockPatient.nationality}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  DOB: {formatDate(mockPatient.dateOfBirth)}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {mockPatient.assignedDoctor.name}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="treatments">Treatments</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Medical History */}
            <Card>
              <CardHeader>
                <CardTitle>Medical History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockPatient.medicalHistory.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="font-medium">{item.condition}</span>
                      <span className="text-sm text-muted-foreground">Since {item.since}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Assigned Doctor */}
            <Card>
              <CardHeader>
                <CardTitle>Assigned Doctor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback>{getInitials(mockPatient.assignedDoctor.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{mockPatient.assignedDoctor.name}</p>
                    <p className="text-sm text-muted-foreground">{mockPatient.assignedDoctor.specialty}</p>
                  </div>
                  <Button variant="outline" size="sm" className="ml-auto">
                    Change Doctor
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => navigate(`/patients/${id}/journey`)}>
                  View Journey
                </Button>
                <Button variant="outline">Create Proposal</Button>
                <Button variant="outline">Upload Records</Button>
                <Button variant="outline">Generate Invoice</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="treatments" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Treatments</CardTitle>
              <Button size="sm">New Treatment</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockPatient.treatments.map((treatment) => (
                  <div key={treatment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">{treatment.procedure}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(treatment.date)} • {formatCurrency(treatment.cost)}
                      </p>
                    </div>
                    <Badge className="bg-info/15 text-info">Scheduled</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Documents</CardTitle>
              <Button size="sm">Upload</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockPatient.documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.type} • {formatDate(doc.uploadedAt)}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">Download</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Invoices</CardTitle>
              <Button size="sm">Create Invoice</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockPatient.invoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <DollarSign className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{invoice.id}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(invoice.date)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">{formatCurrency(invoice.amount)}</span>
                      <Badge className={cn(
                        invoice.status === 'paid' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'
                      )}>
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
