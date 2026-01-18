import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Star,
  CheckCircle,
  Shield,
  Award,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  Clock,
  MessageSquare,
  Video,
  FileText,
  Heart,
  Share2,
  Link as LinkIcon,
  ExternalLink,
  GraduationCap,
  Briefcase,
} from 'lucide-react'
import { findCareService } from '@/services/find-care.service'
import { toast } from 'sonner'

export default function ProviderProfile() {
  const { id } = useParams()
  const [provider, setProvider] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProvider()
  }, [id])

  const loadProvider = async () => {
    try {
      setLoading(true)
      const data = await findCareService.getProvider(id!)
      setProvider(data)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load provider:', error)
      toast.error('Failed to load provider details')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!provider) {
    return (
      <div className="flex items-center justify-center h-96">
        <p>Provider not found</p>
      </div>
    )
  }

  // Use provider data directly (loaded from API)
  const mockProvider = provider

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/find-care">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon">
            <Heart className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Share2 className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="card-dashboard p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-2xl bg-gradient-primary text-white">
              {mockProvider.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">{mockProvider.name}, {mockProvider.title}</h1>
                <p className="text-lg text-muted-foreground">{mockProvider.specialty}</p>
                <p className="text-muted-foreground">{mockProvider.hospital}, {mockProvider.location}</p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-warning text-warning" />
                  <span className="text-xl font-bold">{mockProvider.rating}</span>
                  <span className="text-muted-foreground">({mockProvider.reviewCount} reviews)</span>
                </div>
                <p className="text-sm text-muted-foreground">{mockProvider.experience}+ years experience</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {mockProvider.verified && (
                <Badge variant="verified" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Credentials Verified
                </Badge>
              )}
              {mockProvider.accreditations.map((acc) => (
                <Badge key={acc} variant="outline" className="gap-1">
                  <Award className="h-3 w-3" />
                  {acc}
                </Badge>
              ))}
            </div>

            {/* Blockchain Verification */}
            {mockProvider.blockchainVerified && (
              <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 text-sm">
                  <LinkIcon className="h-4 w-4 text-primary" />
                  <span className="font-medium">Blockchain Verified:</span>
                  <code className="text-primary">{mockProvider.blockchainHash}</code>
                  <Button variant="ghost" size="sm" className="h-auto p-0">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="procedures">Procedures & Pricing</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <div className="card-dashboard p-6">
              <h2 className="text-lg font-semibold mb-4">Book Consultation</h2>
              <p className="text-sm text-muted-foreground mb-4">
                {mockProvider.availability}
              </p>
              <div className="space-y-3">
                <Button className="w-full gap-2">
                  <Video className="h-4 w-4" />
                  Video Consult - {formatCurrency(mockProvider.consultationFee)}
                </Button>
                <Button variant="outline" className="w-full gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Send Message
                </Button>
                <Button variant="outline" className="w-full gap-2" asChild>
                  <Link to={`/find-care/request-treatment?provider=${id}`}>
                    <FileText className="h-4 w-4" />
                    Request Treatment
                  </Link>
                </Button>
              </div>
            </div>

            {/* Success Rates */}
            <div className="card-dashboard p-6 md:col-span-2">
              <h2 className="text-lg font-semibold mb-4">Success Rates</h2>
              <div className="space-y-4">
                {mockProvider.procedures.map((proc) => (
                  <div key={proc.name}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{proc.name}</span>
                      <span className="text-sm">{proc.successRate}% ({proc.cases}+ cases)</span>
                    </div>
                    <Progress value={proc.successRate} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Languages */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4">Languages Spoken</h2>
            <div className="flex flex-wrap gap-2">
              {mockProvider.languages.map((lang) => (
                <Badge key={lang} variant="secondary">{lang}</Badge>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="credentials" className="space-y-6 mt-6">
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Education & Training
            </h2>
            <div className="space-y-4">
              {mockProvider.education.map((edu, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{edu.degree}</h3>
                      {edu.verified && (
                        <Badge variant="verified" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {edu.institution} • {edu.year}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="procedures" className="space-y-6 mt-6">
          <div className="card-dashboard overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium">Procedure</th>
                  <th className="text-left p-4 font-medium">Success Rate</th>
                  <th className="text-left p-4 font-medium">Cases</th>
                  <th className="text-left p-4 font-medium">Cost Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mockProvider.procedures.map((proc) => (
                  <tr key={proc.name} className="hover:bg-muted/50">
                    <td className="p-4 font-medium">{proc.name}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Progress value={proc.successRate} className="h-2 w-24" />
                        <span>{proc.successRate}%</span>
                      </div>
                    </td>
                    <td className="p-4">{proc.cases.toLocaleString()}+</td>
                    <td className="p-4 font-medium">
                      {formatCurrency(proc.price.min)} - {formatCurrency(proc.price.max)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4 mt-6">
          {mockProvider.reviews.map((review) => (
            <div key={review.id} className="card-dashboard p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          'h-4 w-4',
                          i < review.rating ? 'fill-warning text-warning' : 'text-muted'
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {review.patient} • {review.country} • {review.procedure}
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">{review.date}</span>
              </div>
              <p className="text-muted-foreground">{review.comment}</p>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
