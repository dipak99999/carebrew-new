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
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { cn, formatCurrency, formatDate, getInitials } from '@/lib/utils'
import { useDoctor, useDoctorStats } from '@/hooks/useDoctors'

export default function DoctorDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Fetch doctor details from API
  const { data: doctor, isLoading, error } = useDoctor(id!)
  const { data: stats, isLoading: isStatsLoading } = useDoctorStats(id!)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !doctor) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">Doctor not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/doctors')}>
          Back to Directory
        </Button>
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
              <AvatarFallback className="text-2xl">{getInitials(`${doctor.firstName} ${doctor.lastName}`)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">Dr. {doctor.firstName} {doctor.lastName}</h2>
                    {doctor.isVerified && (
                      <Badge variant="verified">Verified</Badge>
                    )}
                    <Badge className={cn(
                      doctor.status === 'active' && 'bg-success/15 text-success',
                      doctor.status === 'inactive' && 'bg-muted text-muted-foreground',
                      doctor.status === 'on_leave' && 'bg-warning/15 text-warning'
                    )}>
                      {doctor.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{doctor.specialization}</p>
                  <p className="text-sm text-muted-foreground">{doctor.designation} • {doctor.department}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {doctor.qualifications?.map((qual, index) => (
                  <Badge key={index} variant="outline">{qual}</Badge>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {doctor.email}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {doctor.phone}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  Joined {formatDate(new Date(doctor.createdAt))}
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
                <p className="text-sm text-muted-foreground">Experience</p>
                <p className="text-2xl font-bold">{doctor.experienceYears} years</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Award className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Consultation Fee</p>
                <p className="text-2xl font-bold">{doctor.consultationFee ? formatCurrency(doctor.consultationFee) : 'N/A'}</p>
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
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl font-bold">{isStatsLoading ? '-' : stats?.totalPatients || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Users className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">License Number</p>
                <p className="text-lg font-bold">{doctor.licenseNumber}</p>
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
                <p className="text-muted-foreground">{doctor.bio || 'No biography available'}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Experience</span>
                  <span className="font-medium">{doctor.experienceYears} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">License #</span>
                  <span className="font-medium">{doctor.licenseNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Doctor #</span>
                  <span className="font-medium">{doctor.doctorNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Consultation Fee</span>
                  <span className="font-medium">{doctor.consultationFee ? formatCurrency(doctor.consultationFee) : 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Languages</span>
                  <span className="font-medium">{doctor.languages?.join(', ') || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department</span>
                  <span className="font-medium">{doctor.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Designation</span>
                  <span className="font-medium">{doctor.designation}</span>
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
              {isStatsLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : stats?.recentPatients && stats.recentPatients.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentPatients.map((patient: any) => (
                    <div key={patient.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>{getInitials(`${patient.firstName} ${patient.lastName}`)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                          <p className="text-sm text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">{formatDate(new Date(patient.createdAt))}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-6">No recent patients</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credentials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Award className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Medical License</p>
                      <p className="text-xs text-muted-foreground">License #: {doctor.licenseNumber}</p>
                    </div>
                  </div>
                  {doctor.isVerified ? (
                    <Badge variant="success">Verified</Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
                </div>

                {doctor.qualifications && doctor.qualifications.length > 0 && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Qualifications</p>
                        <p className="text-xs text-muted-foreground">{doctor.qualifications.join(', ')}</p>
                      </div>
                    </div>
                  </div>
                )}

                {doctor.awardsAndRecognitions && doctor.awardsAndRecognitions.length > 0 && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Awards & Recognitions</p>
                        <p className="text-xs text-muted-foreground">{doctor.awardsAndRecognitions.join(', ')}</p>
                      </div>
                    </div>
                  </div>
                )}

                {doctor.verificationDate && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Verification Date</p>
                        <p className="text-xs text-muted-foreground">{formatDate(new Date(doctor.verificationDate))}</p>
                        {doctor.verificationNotes && (
                          <p className="text-xs text-muted-foreground mt-1">{doctor.verificationNotes}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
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
              {isStatsLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : stats ? (
                <>
                  {stats.totalPatients !== undefined && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Patients</span>
                        <span className="text-sm font-medium">{stats.totalPatients}</span>
                      </div>
                    </div>
                  )}
                  {stats.appointmentCount !== undefined && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Appointments</span>
                        <span className="text-sm font-medium">{stats.appointmentCount}</span>
                      </div>
                    </div>
                  )}
                  {stats.completedAppointments !== undefined && stats.appointmentCount > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Appointment Completion Rate</span>
                        <span className="text-sm font-medium">{Math.round((stats.completedAppointments / stats.appointmentCount) * 100)}%</span>
                      </div>
                      <Progress value={(stats.completedAppointments / stats.appointmentCount) * 100} />
                    </div>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground text-center py-6">No performance data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
