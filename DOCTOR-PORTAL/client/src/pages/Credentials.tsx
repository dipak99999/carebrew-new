import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Award,
  Shield,
  CheckCircle,
  Clock,
  Upload,
  Edit,
  Eye,
  Star,
  Users,
  TrendingUp,
  Building2,
  GraduationCap,
  FileText,
  Globe,
  Calendar,
  Plus,
} from 'lucide-react'

interface Credential {
  id: string
  type: 'license' | 'certification' | 'degree' | 'membership'
  title: string
  issuer: string
  issueDate: string
  expiryDate?: string
  verified: boolean
  blockchainHash?: string
}

const mockCredentials: Credential[] = [
  {
    id: '1',
    type: 'license',
    title: 'Medical License - Karnataka Medical Council',
    issuer: 'Karnataka Medical Council, India',
    issueDate: '2015-06-15',
    expiryDate: '2025-06-14',
    verified: true,
    blockchainHash: '0x8a7b9c0d...',
  },
  {
    id: '2',
    type: 'certification',
    title: 'Board Certification - Interventional Cardiology',
    issuer: 'National Board of Examinations, India',
    issueDate: '2018-03-20',
    verified: true,
    blockchainHash: '0x5c4d2e1f...',
  },
  {
    id: '3',
    type: 'degree',
    title: 'MD - Cardiology',
    issuer: 'All India Institute of Medical Sciences',
    issueDate: '2012-05-01',
    verified: true,
    blockchainHash: '0x2b3c4d5e...',
  },
  {
    id: '4',
    type: 'membership',
    title: 'Fellow - Cardiological Society of India',
    issuer: 'Cardiological Society of India',
    issueDate: '2019-01-10',
    verified: true,
  },
]

const mockProfile = {
  name: 'Dr. Rajesh Patel',
  title: 'Interventional Cardiologist',
  hospital: 'Apollo Hospital, Chennai',
  experience: 15,
  specializations: ['Coronary Interventions', 'Structural Heart Disease', 'Cardiac Imaging'],
  languages: ['English', 'Hindi', 'Tamil'],
  bio: 'Dr. Rajesh Patel is a highly experienced interventional cardiologist with over 15 years of expertise in treating complex cardiac conditions. He has performed over 5,000 successful cardiac interventions and is known for his patient-centric approach.',
}

const mockMetrics = {
  totalPatients: 5240,
  successRate: 98.5,
  avgRating: 4.9,
  reviewCount: 324,
}

const typeConfig = {
  license: { label: 'License', icon: Shield, color: 'primary' },
  certification: { label: 'Certification', icon: Award, color: 'success' },
  degree: { label: 'Degree', icon: GraduationCap, color: 'info' },
  membership: { label: 'Membership', icon: Users, color: 'warning' },
}

export default function Credentials() {
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Credentials</h1>
          <p className="text-muted-foreground">Manage your profile and verifications</p>
        </div>
        <Button>
          <Edit className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      {/* Profile Header */}
      <div className="card-dashboard p-6">
        <div className="flex items-start gap-6">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-2xl">RP</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold">{mockProfile.name}</h2>
              <Badge variant="verified" className="gap-1">
                <Shield className="h-3 w-3" />
                Verified
              </Badge>
            </div>
            <p className="text-muted-foreground mb-2">{mockProfile.title}</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Building2 className="h-4 w-4" />
                {mockProfile.hospital}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {mockProfile.experience} years experience
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-lg bg-primary/5">
              <p className="text-2xl font-bold text-primary">{mockMetrics.totalPatients.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Patients</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-success/5">
              <p className="text-2xl font-bold text-success">{mockMetrics.successRate}%</p>
              <p className="text-xs text-muted-foreground">Success Rate</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-warning/5">
              <div className="flex items-center justify-center gap-1">
                <p className="text-2xl font-bold text-warning">{mockMetrics.avgRating}</p>
                <Star className="h-5 w-5 fill-warning text-warning" />
              </div>
              <p className="text-xs text-muted-foreground">Rating</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-info/5">
              <p className="text-2xl font-bold text-info">{mockMetrics.reviewCount}</p>
              <p className="text-xs text-muted-foreground">Reviews</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="profile">Public Profile</TabsTrigger>
          <TabsTrigger value="credentials">
            Certifications
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">{mockCredentials.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="metrics">Outcome Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-6">
          {/* Bio */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3">About</h3>
            <p className="text-muted-foreground">{mockProfile.bio}</p>
          </div>

          {/* Specializations */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3">Specializations</h3>
            <div className="flex flex-wrap gap-2">
              {mockProfile.specializations.map((spec) => (
                <Badge key={spec} variant="outline" className="px-3 py-1">
                  {spec}
                </Badge>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3">Languages</h3>
            <div className="flex flex-wrap gap-2">
              {mockProfile.languages.map((lang) => (
                <Badge key={lang} variant="secondary">
                  <Globe className="h-3 w-3 mr-1" />
                  {lang}
                </Badge>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="credentials" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Credential
            </Button>
          </div>
          {mockCredentials.map((credential) => {
            const config = typeConfig[credential.type]
            const TypeIcon = config.icon
            const isExpiringSoon =
              credential.expiryDate &&
              new Date(credential.expiryDate) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)

            return (
              <div key={credential.id} className="card-dashboard p-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-${config.color}/10`}>
                    <TypeIcon className={`h-6 w-6 text-${config.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{credential.title}</h3>
                      {credential.verified && (
                        <Badge variant="verified" className="gap-1">
                          <Shield className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                      {isExpiringSoon && (
                        <Badge variant="warning" className="gap-1">
                          <Clock className="h-3 w-3" />
                          Expiring Soon
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{credential.issuer}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Issued: {formatDate(credential.issueDate)}</span>
                      {credential.expiryDate && (
                        <span>Expires: {formatDate(credential.expiryDate)}</span>
                      )}
                    </div>
                    {credential.blockchainHash && (
                      <div className="mt-2">
                        <Badge variant="blockchain" className="gap-1">
                          <Shield className="h-3 w-3" />
                          Blockchain: {credential.blockchainHash}
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6 mt-6">
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Performance Metrics</h3>
            <p className="text-sm text-muted-foreground mb-6">
              These metrics are calculated from verified patient outcomes and are visible on your public profile.
            </p>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span>Success Rate</span>
                  <span className="font-semibold">{mockMetrics.successRate}%</span>
                </div>
                <Progress value={mockMetrics.successRate} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span>Patient Satisfaction</span>
                  <span className="font-semibold">96%</span>
                </div>
                <Progress value={96} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span>Follow-up Completion</span>
                  <span className="font-semibold">92%</span>
                </div>
                <Progress value={92} className="h-2" />
              </div>
            </div>
          </div>

          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Recent Reviews</h3>
            <div className="space-y-4">
              {[
                { name: 'John S.', rating: 5, comment: 'Excellent care and very thorough explanation of the procedure.' },
                { name: 'Sarah M.', rating: 5, comment: 'Dr. Patel made me feel comfortable throughout the entire process.' },
                { name: 'Michael C.', rating: 4, comment: 'Very professional and knowledgeable. Highly recommend.' },
              ].map((review, i) => (
                <div key={i} className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{review.name}</span>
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
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
