import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  Star,
  CheckCircle,
  Award,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  MessageSquare,
  FileText,
  Heart,
  Share2,
  Building2,
  User,
  Bed,
  Stethoscope,
  Languages,
  Shield,
  AlertCircle,
} from 'lucide-react'
import { findCareService } from '@/services/find-care.service'
import { toast } from 'sonner'

export default function ProviderProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [provider, setProvider] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadProvider()
  }, [id])

  const loadProvider = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await findCareService.getProvider(id!)
      if (data?.error) {
        setError(data.error)
        setProvider(null)
      } else {
        setProvider(data)
      }
    } catch (err: any) {
      console.error('Failed to load provider:', err)
      setError('Failed to load provider details')
      toast.error('Failed to load provider details')
    } finally {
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

  if (error || !provider) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/find-care">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <AlertCircle className="h-16 w-16 text-muted-foreground" />
          <p className="text-lg text-muted-foreground">{error || 'Provider not found'}</p>
          <Button asChild>
            <Link to="/find-care">Back to Find Care</Link>
          </Button>
        </div>
      </div>
    )
  }

  const isHospital = provider.type === 'hospital'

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
            <AvatarImage src={provider.avatar} />
            <AvatarFallback className="text-2xl bg-gradient-primary text-white">
              {isHospital ? (
                <Building2 className="h-10 w-10" />
              ) : (
                provider.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || 'P'
              )}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold">{provider.name}</h1>
                  {provider.verified && (
                    <CheckCircle className="h-5 w-5 text-primary" />
                  )}
                </div>
                <p className="text-lg text-muted-foreground">
                  {provider.specialty || (isHospital ? 'Healthcare Facility' : 'Healthcare Provider')}
                </p>
                {(provider.city || provider.country) && (
                  <p className="text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-4 w-4" />
                    {[provider.address, provider.city, provider.state, provider.country]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-warning text-warning" />
                  <span className="text-xl font-bold">{Number(provider.rating || 0).toFixed(1)}</span>
                  <span className="text-muted-foreground">({provider.reviewCount || 0} reviews)</span>
                </div>
                <Badge variant={isHospital ? 'secondary' : 'outline'} className="gap-1">
                  {isHospital ? (
                    <>
                      <Building2 className="h-3 w-3" />
                      Hospital
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3" />
                      Doctor
                    </>
                  )}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {provider.verified && (
                <Badge variant="default" className="gap-1 bg-green-600">
                  <CheckCircle className="h-3 w-3" />
                  Verified Provider
                </Badge>
              )}
              {provider.hospitalType && (
                <Badge variant="outline" className="gap-1">
                  <Shield className="h-3 w-3" />
                  {provider.hospitalType}
                </Badge>
              )}
              {provider.accreditations?.map((acc: string) => (
                <Badge key={acc} variant="outline" className="gap-1">
                  <Award className="h-3 w-3" />
                  {acc}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          {isHospital && <TabsTrigger value="facilities">Facilities</TabsTrigger>}
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Get in Touch</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full gap-2" asChild>
                  <Link to={`/find-care/request-treatment?provider=${id}`}>
                    <FileText className="h-4 w-4" />
                    Request Treatment
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => navigate(`/messages?new=true&providerId=${id}&providerName=${encodeURIComponent(provider.name)}`)}
                >
                  <MessageSquare className="h-4 w-4" />
                  Send Message
                </Button>
                {provider.phone && (
                  <Button variant="outline" className="w-full gap-2" asChild>
                    <a href={`tel:${provider.phone}`}>
                      <Phone className="h-4 w-4" />
                      Call Now
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Key Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isHospital && provider.beds > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Bed className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{provider.beds} Beds</p>
                      <p className="text-sm text-muted-foreground">Bed Capacity</p>
                    </div>
                  </div>
                )}
                {provider.specialties?.length > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Stethoscope className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{provider.specialties.length} Specialties</p>
                      <p className="text-sm text-muted-foreground">{provider.specialties.slice(0, 3).join(', ')}</p>
                    </div>
                  </div>
                )}
                {provider.registrationNumber && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Registration</p>
                      <p className="text-sm text-muted-foreground">{provider.registrationNumber}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Specialties */}
          {provider.specialties?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-primary" />
                  Specialties
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {provider.specialties.map((specialty: string) => (
                    <Badge key={specialty} variant="secondary">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Languages */}
          {provider.languagesSpoken?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Languages className="h-5 w-5 text-primary" />
                  Languages Spoken
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {provider.languagesSpoken.map((lang: string) => (
                    <Badge key={lang} variant="outline">
                      {lang}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Description */}
          {provider.description && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{provider.description}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="contact" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {provider.email && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <a href={`mailto:${provider.email}`} className="font-medium hover:text-primary">
                      {provider.email}
                    </a>
                  </div>
                </div>
              )}
              {provider.phone && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <a href={`tel:${provider.phone}`} className="font-medium hover:text-primary">
                      {provider.phone}
                    </a>
                  </div>
                </div>
              )}
              {provider.website && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Website</p>
                    <a
                      href={provider.website.startsWith('http') ? provider.website : `https://${provider.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:text-primary"
                    >
                      {provider.website}
                    </a>
                  </div>
                </div>
              )}
              {(provider.address || provider.city || provider.country) && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p className="font-medium">
                      {[provider.address, provider.city, provider.state, provider.country, provider.postalCode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contact Person */}
          {provider.contactPerson && (provider.contactPerson.firstName || provider.contactPerson.lastName) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Person</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      {`${provider.contactPerson.firstName?.[0] || ''}${provider.contactPerson.lastName?.[0] || ''}`}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {[provider.contactPerson.firstName, provider.contactPerson.lastName].filter(Boolean).join(' ')}
                    </p>
                    {provider.contactPerson.email && (
                      <p className="text-sm text-muted-foreground">{provider.contactPerson.email}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {isHospital && (
          <TabsContent value="facilities" className="space-y-6 mt-6">
            {/* Facilities */}
            {provider.facilities?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Facilities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {provider.facilities.map((facility: string) => (
                      <Badge key={facility} variant="secondary">
                        {facility}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Services */}
            {provider.services?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Services</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {provider.services.map((service: string) => (
                      <Badge key={service} variant="outline">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Insurance Accepted */}
            {provider.insuranceAccepted?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Insurance Accepted</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {provider.insuranceAccepted.map((insurance: string) => (
                      <Badge key={insurance} variant="outline">
                        {insurance}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Working Hours */}
            {provider.workingHours && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Working Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {typeof provider.workingHours === 'string'
                      ? provider.workingHours
                      : JSON.stringify(provider.workingHours)}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Emergency Services */}
            {provider.emergencyServices && (
              <Card className="border-red-500/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-red-500/10">
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    </div>
                    <div>
                      <p className="font-medium text-red-500">Emergency Services Available</p>
                      <p className="text-sm text-muted-foreground">24/7 Emergency Care</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* No facilities message */}
            {!provider.facilities?.length && !provider.services?.length && !provider.insuranceAccepted?.length && (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No facility information available yet.</p>
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
