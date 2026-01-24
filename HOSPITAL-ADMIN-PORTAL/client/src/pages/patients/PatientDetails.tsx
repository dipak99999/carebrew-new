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
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'
import { usePatient } from '@/hooks/usePatients'

const statusConfig = {
  inquiry: { label: 'Inquiry', className: 'bg-info/15 text-info' },
  consultation_booked: { label: 'Consultation Booked', className: 'bg-primary/15 text-primary' },
  active: { label: 'Active', className: 'bg-success/15 text-success' },
  discharged: { label: 'Discharged', className: 'bg-muted text-muted-foreground' },
  inactive: { label: 'Inactive', className: 'bg-destructive/15 text-destructive' },
}

export default function PatientDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Fetch patient data from API
  const { data: patient, isLoading, error } = usePatient(id || '')

  if (isLoading) {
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
            <h1 className="text-2xl font-bold">Patient Details</h1>
          </div>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <p className="text-lg font-medium">Patient not found</p>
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
              <AvatarFallback className="text-2xl">{getInitials(`${patient.firstName} ${patient.lastName}`)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{patient.firstName} {patient.lastName}</h2>
                  <p className="text-muted-foreground">{patient.patientNumber}</p>
                </div>
                <Badge className={cn('font-medium', statusConfig[patient.status as keyof typeof statusConfig]?.className || 'bg-muted text-muted-foreground')}>
                  {statusConfig[patient.status as keyof typeof statusConfig]?.label || patient.status}
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {patient.email}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {patient.phone}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  {patient.country}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  DOB: {formatDate(patient.dateOfBirth)} ({patient.age} years)
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {patient.assignedDoctorId ? 'Doctor Assigned' : 'No Doctor Assigned'}
                </div>
                <div className="flex items-center gap-2 text-sm capitalize">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {patient.gender}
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
            {/* Patient Information */}
            <Card>
              <CardHeader>
                <CardTitle>Patient Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">Blood Group</span>
                    <span className="text-sm font-medium">{patient.bloodGroup || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">Height</span>
                    <span className="text-sm font-medium">{patient.height ? `${patient.height} cm` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">Weight</span>
                    <span className="text-sm font-medium">{patient.weight ? `${patient.weight} kg` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">BMI</span>
                    <span className="text-sm font-medium">{patient.bmi ? patient.bmi.toFixed(1) : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">Marital Status</span>
                    <span className="text-sm font-medium capitalize">{patient.maritalStatus || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">Occupation</span>
                    <span className="text-sm font-medium">{patient.occupation || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-sm text-muted-foreground">Preferred Language</span>
                    <span className="text-sm font-medium">{patient.preferredLanguage || 'N/A'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact & Address */}
            <Card>
              <CardHeader>
                <CardTitle>Contact & Address</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="py-2 border-b">
                    <p className="text-sm text-muted-foreground mb-1">Address</p>
                    <p className="text-sm font-medium">{patient.address}</p>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">City</span>
                    <span className="text-sm font-medium">{patient.city}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">State</span>
                    <span className="text-sm font-medium">{patient.state}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm text-muted-foreground">Postal Code</span>
                    <span className="text-sm font-medium">{patient.postalCode}</span>
                  </div>
                  <div className="py-2 border-b">
                    <p className="text-sm text-muted-foreground mb-1">Emergency Contact</p>
                    <p className="text-sm font-medium">{patient.emergencyContactName || 'N/A'}</p>
                    {patient.emergencyContactPhone && (
                      <p className="text-sm text-muted-foreground">{patient.emergencyContactPhone}</p>
                    )}
                    {patient.emergencyContactRelation && (
                      <p className="text-xs text-muted-foreground capitalize">({patient.emergencyContactRelation})</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Medical Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Allergies</CardTitle>
              </CardHeader>
              <CardContent>
                {patient.allergies && patient.allergies.length > 0 ? (
                  <div className="space-y-2">
                    {patient.allergies.map((allergy, index) => (
                      <div key={index} className="p-2 bg-destructive/10 text-destructive rounded">
                        {allergy}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No known allergies</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Chronic Conditions</CardTitle>
              </CardHeader>
              <CardContent>
                {patient.chronicConditions && patient.chronicConditions.length > 0 ? (
                  <div className="space-y-2">
                    {patient.chronicConditions.map((condition, index) => (
                      <div key={index} className="p-2 bg-warning/10 text-warning rounded">
                        {condition}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No chronic conditions</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Current Medications</CardTitle>
              </CardHeader>
              <CardContent>
                {patient.currentMedications && patient.currentMedications.length > 0 ? (
                  <div className="space-y-2">
                    {patient.currentMedications.map((medication, index) => (
                      <div key={index} className="p-2 bg-info/10 text-info rounded">
                        {medication}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No current medications</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Notes */}
          {patient.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{patient.notes}</p>
              </CardContent>
            </Card>
          )}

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
              <div className="py-8 text-center text-muted-foreground">
                <p>Treatment history will be displayed here</p>
                <p className="text-sm mt-1">Integration with treatment module coming soon</p>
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
              <div className="py-8 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Patient documents will be displayed here</p>
                <p className="text-sm mt-1">Integration with document module coming soon</p>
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
              <div className="py-8 text-center text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Patient invoices will be displayed here</p>
                <p className="text-sm mt-1">Integration with billing module coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
