import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Award,
  Shield,
  Clock,
  Edit,
  Eye,
  Star,
  Users,
  Building2,
  GraduationCap,
  Globe,
  Calendar,
  Plus,
  CheckCircle,
  FileText,
  TrendingUp,
  AlertCircle,
  MapPin,
  User,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type CredentialType = 'license' | 'certification' | 'degree' | 'membership'

interface Credential {
  id: string
  type: CredentialType
  title: string
  issuer: string
  issueDate: string
  expiryDate?: string
  verified: boolean
  blockchainHash?: string
}

interface DoctorProfile {
  firstName: string
  lastName: string
  title: string
  specialization: string
  hospital: string
  experience: number
  bio: string
  specializations: string[]
  languages: string[]
  isVerified: boolean
}

const typeConfig = {
  license: { label: 'License', icon: Shield, color: 'text-primary' },
  certification: { label: 'Certification', icon: Award, color: 'text-success' },
  degree: { label: 'Degree', icon: GraduationCap, color: 'text-info' },
  membership: { label: 'Membership', icon: Users, color: 'text-warning' },
}

// Mock data
const mockProfile: DoctorProfile = {
  firstName: 'John',
  lastName: 'Smith',
  title: 'Chief of Cardiothoracic Surgery',
  specialization: 'Cardiothoracic Surgery',
  hospital: 'Mayo Clinic',
  experience: 15,
  bio: 'Board-certified cardiothoracic surgeon with over 15 years of experience in complex cardiac procedures. Specialized in minimally invasive cardiac surgery and heart transplants. Passionate about improving patient outcomes through innovative surgical techniques.',
  specializations: ['Cardiac Surgery', 'Heart Transplant', 'Minimally Invasive Surgery', 'Valve Repair'],
  languages: ['English', 'Spanish', 'French'],
  isVerified: true,
}

const mockCredentials: Credential[] = [
  {
    id: '1',
    type: 'license',
    title: 'Medical License - California',
    issuer: 'Medical Board of California',
    issueDate: '2010-05-15',
    expiryDate: '2026-05-15',
    verified: true,
    blockchainHash: '0x1a2b3c4d5e6f7g8h',
  },
  {
    id: '2',
    type: 'certification',
    title: 'Board Certification - Cardiothoracic Surgery',
    issuer: 'American Board of Thoracic Surgery',
    issueDate: '2012-08-20',
    verified: true,
    blockchainHash: '0x9i8j7k6l5m4n3o2p',
  },
  {
    id: '3',
    type: 'degree',
    title: 'Doctor of Medicine (M.D.)',
    issuer: 'Harvard Medical School',
    issueDate: '2008-06-01',
    verified: true,
  },
  {
    id: '4',
    type: 'membership',
    title: 'Fellow of American College of Surgeons',
    issuer: 'American College of Surgeons',
    issueDate: '2015-03-10',
    verified: true,
  },
]

const mockStats = {
  totalPatients: 1250,
  successRate: 98,
  avgRating: 4.8,
  reviewCount: 327,
}

export default function Credentials() {
  const [activeTab, setActiveTab] = useState('profile')

  const fullName = `${mockProfile.firstName} ${mockProfile.lastName}`
  const initials = `${mockProfile.firstName[0]}${mockProfile.lastName[0]}`

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Credentials</h1>
          <p className="text-muted-foreground mt-1">My profile, certifications, verification status, and outcome metrics</p>
        </div>
        <Button className="gap-2">
          <Edit className="h-4 w-4" />
          Edit Profile
        </Button>
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-28 w-28 ring-4 ring-primary/10">
              <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-primary/20 to-primary/10">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold">{fullName}</h2>
                {mockProfile.isVerified && (
                  <Badge variant="outline" className="gap-1 border-success text-success">
                    <Shield className="h-4 w-4" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-lg text-muted-foreground mb-3">{mockProfile.title}</p>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  {mockProfile.hospital}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {mockProfile.experience} years experience
                </span>
                <span className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  {mockCredentials.length} credentials
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Patients</p>
                <p className="text-3xl font-bold mt-2">{mockStats.totalPatients.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">Career total</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                <p className="text-3xl font-bold mt-2">{mockStats.successRate}%</p>
                <p className="text-xs text-success mt-1">↑ 2% from last quarter</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Average Rating</p>
                <div className="flex items-center gap-2 mt-2">
                  <p className="text-3xl font-bold">{mockStats.avgRating}</p>
                  <Star className="h-6 w-6 fill-warning text-warning" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Based on {mockStats.reviewCount} reviews</p>
              </div>
              <div className="p-4 rounded-2xl bg-warning/10">
                <Star className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Patient Reviews</p>
                <p className="text-3xl font-bold mt-2">{mockStats.reviewCount}</p>
                <p className="text-xs text-muted-foreground mt-1">Total feedback</p>
              </div>
              <div className="p-4 rounded-2xl bg-info/10">
                <FileText className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Public Profile</TabsTrigger>
          <TabsTrigger value="credentials" className="gap-2">
            Certifications
            <Badge variant="secondary" className="ml-1">
              {mockCredentials.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="metrics">Outcome Metrics</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          {/* Bio */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <User className="h-5 w-5" />
                About
              </h3>
              <p className="text-muted-foreground leading-relaxed">{mockProfile.bio}</p>
            </CardContent>
          </Card>

          {/* Specializations */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Award className="h-5 w-5" />
                Specializations
              </h3>
              <div className="flex flex-wrap gap-3">
                {mockProfile.specializations.map((spec) => (
                  <Badge key={spec} variant="outline" className="px-4 py-2 text-sm">
                    {spec}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Languages */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Languages
              </h3>
              <div className="flex flex-wrap gap-3">
                {mockProfile.languages.map((lang) => (
                  <Badge key={lang} variant="secondary" className="gap-2 px-4 py-2 text-sm">
                    <Globe className="h-4 w-4" />
                    {lang}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Credentials Tab */}
        <TabsContent value="credentials" className="space-y-4">
          <div className="flex justify-end">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Credential
            </Button>
          </div>
          {mockCredentials.map((credential) => {
            const config = typeConfig[credential.type]
            const TypeIcon = config.icon
            const issueDate = new Date(credential.issueDate)
            const expiryDate = credential.expiryDate ? new Date(credential.expiryDate) : null
            const isExpiringSoon =
              expiryDate && expiryDate.getTime() < Date.now() + 90 * 24 * 60 * 60 * 1000

            return (
              <Card key={credential.id} className="hover:shadow-lg hover:border-primary/50 transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="p-4 rounded-2xl bg-muted">
                      <TypeIcon className={cn('h-8 w-8', config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">{credential.title}</h3>
                            {credential.verified && (
                              <Badge variant="outline" className="gap-1 border-success text-success">
                                <Shield className="h-3 w-3" />
                                Verified
                              </Badge>
                            )}
                            {isExpiringSoon && (
                              <Badge variant="outline" className="gap-1 border-warning text-warning">
                                <AlertCircle className="h-3 w-3" />
                                Expiring Soon
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{credential.issuer}</p>
                          <div className="flex items-center gap-6 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Issued: {issueDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </span>
                            {expiryDate && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Expires: {expiryDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                </span>
                              </>
                            )}
                          </div>
                          {credential.blockchainHash && (
                            <div className="mt-3">
                              <Badge variant="outline" className="gap-1 border-primary text-primary text-xs">
                                <Shield className="h-3 w-3" />
                                Blockchain: {credential.blockchainHash.substring(0, 16)}...
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </TabsContent>

        {/* Metrics Tab */}
        <TabsContent value="metrics" className="space-y-6">
          {/* Performance Metrics */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-lg mb-2">Performance Metrics</h3>
              <p className="text-sm text-muted-foreground mb-6">
                These metrics are calculated from verified patient outcomes and are visible on your public profile.
              </p>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Success Rate</span>
                    <span className="font-semibold text-success">{mockStats.successRate}%</span>
                  </div>
                  <Progress value={mockStats.successRate} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-1">Based on verified patient outcomes</p>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Patient Satisfaction</span>
                    <span className="font-semibold text-success">96%</span>
                  </div>
                  <Progress value={96} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-1">Post-treatment satisfaction surveys</p>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Follow-up Completion</span>
                    <span className="font-semibold text-info">92%</span>
                  </div>
                  <Progress value={92} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-1">Patients completing post-operative care</p>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Complication Rate</span>
                    <span className="font-semibold text-warning">2%</span>
                  </div>
                  <Progress value={2} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-1">Post-operative complications</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Reviews */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-lg mb-4">Recent Patient Reviews</h3>
              <div className="space-y-4">
                {[
                  {
                    name: 'John S.',
                    rating: 5,
                    date: '2024-03-15',
                    comment: 'Excellent care and very thorough explanation of the procedure. Dr. Smith made me feel comfortable throughout the entire process.',
                  },
                  {
                    name: 'Sarah M.',
                    rating: 5,
                    date: '2024-03-10',
                    comment:
                      'Made me feel comfortable throughout the entire process. The surgery was successful and recovery went smoothly.',
                  },
                  {
                    name: 'Michael C.',
                    rating: 4,
                    date: '2024-03-05',
                    comment:
                      'Very professional and knowledgeable. Highly recommend to anyone needing cardiac surgery.',
                  },
                ].map((review, i) => (
                  <div key={i} className="p-4 rounded-lg bg-muted/50 border">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">{review.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{review.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, j) => (
                            <Star
                              key={j}
                              className={cn(
                                'h-4 w-4',
                                j < review.rating ? 'fill-warning text-warning' : 'text-muted-foreground'
                              )}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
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
