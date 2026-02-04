import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/contexts/AuthContext'
import {
  Bell,
  Shield,
  Mail,
  MessageSquare,
  Calendar,
  Check,
  Key,
  Monitor,
  Globe,
  User,
  Stethoscope,
  GraduationCap,
  Briefcase,
  MapPin,
  Camera,
  Loader2,
  Phone,
  FileText,
  Clock,
  Languages,
  DollarSign,
  Video,
  Building,
} from 'lucide-react'

export default function Settings() {
  const { doctor, isLoading, refreshProfile } = useAuth()

  const [notifications, setNotifications] = useState({
    newPatients: true,
    messages: true,
    appointments: true,
    documents: true,
    marketing: false,
  })

  // Refresh profile on mount to get latest data
  useEffect(() => {
    refreshProfile()
  }, [])

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your profile and account preferences</p>
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {doctor?.firstName?.charAt(0) || ''}{doctor?.lastName?.charAt(0) || ''}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                variant="outline"
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full"
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">
                Dr. {doctor?.firstName || ''} {doctor?.lastName || ''}
              </h2>
              <p className="text-muted-foreground">{doctor?.primarySpecialization || 'Specialization'}</p>
              <div className="flex flex-wrap gap-4 mt-4 text-sm">
                <div className="flex items-center gap-1">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {doctor?.email || 'Email'}
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {doctor?.phone || 'Phone'}
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  {doctor?.medicalLicenseNumber || 'License'}
                </div>
                {doctor?.currentHospital && (
                  <div className="flex items-center gap-1">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    {doctor.currentHospital}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile">
        <TabsList className="flex-wrap">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="practice">Practice</TabsTrigger>
          <TabsTrigger value="address">Address</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Personal Information
              </CardTitle>
              <CardDescription>Your basic personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <Input value={doctor?.firstName || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Last Name</Label>
                  <Input value={doctor?.lastName || ''} disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={doctor?.email || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={doctor?.phone || ''} disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input value={doctor?.dateOfBirth || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Input value={doctor?.gender || ''} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Credentials Tab */}
        <TabsContent value="credentials" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Medical Credentials
              </CardTitle>
              <CardDescription>Your professional licenses and registrations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Medical License Number</Label>
                  <Input value={doctor?.medicalLicenseNumber || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>License Expiry Date</Label>
                  <Input value={doctor?.licenseExpiryDate || ''} disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Medical Council Registration</Label>
                  <Input value={doctor?.medicalCouncilRegistration || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>NPI Number</Label>
                  <Input value={doctor?.npiNumber || ''} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label>DEA Number</Label>
                <Input value={doctor?.deaNumber || ''} disabled />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-primary" />
                Specialization
              </CardTitle>
              <CardDescription>Your medical specialties</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Specialization</Label>
                  <Input value={doctor?.primarySpecialization || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Sub-Specialization</Label>
                  <Input value={doctor?.subSpecialization || ''} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Years of Experience</Label>
                <Input value={doctor?.yearsOfExperience?.toString() || ''} disabled />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Education Tab */}
        <TabsContent value="education" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Education & Certifications
              </CardTitle>
              <CardDescription>Your academic qualifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Highest Degree</Label>
                  <Input value={doctor?.highestDegree || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>University</Label>
                  <Input value={doctor?.university || ''} disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Graduation Year</Label>
                  <Input value={doctor?.graduationYear || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Additional Certifications</Label>
                  <Input value={doctor?.additionalCertifications || ''} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Practice Tab */}
        <TabsContent value="practice" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Practice Details
              </CardTitle>
              <CardDescription>Your current practice information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    Current Hospital/Clinic
                  </Label>
                  <Input value={doctor?.currentHospital || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Consultation Fee
                  </Label>
                  <Input value={doctor?.consultationFee || ''} disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Consultation Hours
                  </Label>
                  <Input value={doctor?.consultationHours || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Languages className="h-4 w-4" />
                    Languages Spoken
                  </Label>
                  <Input value={doctor?.languagesSpoken || ''} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  Available for Teleconsultation
                </Label>
                <Input
                  value={doctor?.availableForTeleconsultation ? 'Yes' : 'No'}
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label>Professional Bio</Label>
                <textarea
                  className="w-full min-h-[100px] px-3 py-2 text-sm rounded-md border border-input bg-background disabled:cursor-not-allowed disabled:opacity-50"
                  value={doctor?.professionalBio || ''}
                  disabled
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Address Tab */}
        <TabsContent value="address" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Address Information
              </CardTitle>
              <CardDescription>Your contact address details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Street Address</Label>
                <Input value={doctor?.address || ''} disabled />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input value={doctor?.city || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>State/Province</Label>
                  <Input value={doctor?.state || ''} disabled />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Country</Label>
                  <Input value={doctor?.country || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>PIN/ZIP Code</Label>
                  <Input value={doctor?.pincode || ''} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Manage how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { key: 'newPatients', label: 'New Patient Requests', icon: MessageSquare, desc: 'Get notified when new patients submit inquiries' },
                  { key: 'messages', label: 'Patient Messages', icon: Mail, desc: 'Receive alerts for new messages from patients' },
                  { key: 'appointments', label: 'Appointment Reminders', icon: Calendar, desc: 'Get reminders before scheduled consultations' },
                  { key: 'documents', label: 'Document Uploads', icon: Shield, desc: 'Alert when patients upload new records' },
                  { key: 'marketing', label: 'News & Updates', icon: Globe, desc: 'Platform updates and announcements' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleNotification(item.key as keyof typeof notifications)}
                        className={cn(
                          'w-12 h-6 rounded-full transition-colors relative',
                          notifications[item.key as keyof typeof notifications] ? 'bg-primary' : 'bg-muted'
                        )}
                      >
                        <span
                          className={cn(
                            'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                            notifications[item.key as keyof typeof notifications] ? 'translate-x-7' : 'translate-x-1'
                          )}
                        />
                      </button>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6 mt-6">
          {/* Two-Factor Auth */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle>Two-Factor Authentication</CardTitle>
                    <CardDescription>Add extra security to your account</CardDescription>
                  </div>
                </div>
                <Badge variant={doctor?.twoFactorEnabled ? "default" : "secondary"} className="gap-1">
                  {doctor?.twoFactorEnabled ? (
                    <>
                      <Check className="h-3 w-3" />
                      Enabled
                    </>
                  ) : (
                    'Disabled'
                  )}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Active Sessions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-primary" />
                  Active Sessions
                </CardTitle>
                <Button variant="outline" size="sm">Sign Out All</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/30">
                  <div className="flex items-center gap-3">
                    <Monitor className="h-5 w-5" />
                    <div>
                      <p className="font-medium">Current Session</p>
                      <p className="text-sm text-muted-foreground">
                        Last login: {doctor?.lastLoginAt ? new Date(doctor.lastLoginAt).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
