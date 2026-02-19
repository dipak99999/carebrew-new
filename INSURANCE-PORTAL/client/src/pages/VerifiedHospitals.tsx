import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { providersService } from '@/services/providers.service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Building2,
  Search,
  Plus,
  MapPin,
  Star,
  CheckCircle,
  ExternalLink,
  Award,
  Globe,
} from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { Provider } from '@/types'

// Fallback data
const fallbackHospitals = [
  {
    id: '1',
    name: 'Apollo Hospital',
    address: { city: 'Chennai', country: 'India', street: '', state: '', postalCode: '' },
    specialties: ['Cardiac', 'Oncology', 'Orthopedics'],
    rating: 4.8,
    totalClaims: 1250,
    approvedClaims: 1150,
    isVerified: true,
    verifiedAt: '2023-06-15',
    credentials: [{ credentialType: 'JCI' }, { credentialType: 'NABH' }, { credentialType: 'ISO 9001' }],
  },
]

export default function VerifiedHospitals() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch providers
  const { data: providersResponse, isLoading } = useQuery({
    queryKey: ['providers'],
    queryFn: async () => {
      const response = await providersService.getProviders()
      return response
    },
  })

  const providers: any[] = providersResponse?.data || fallbackHospitals

  const filteredHospitals = providers.filter((hospital: any) =>
    (hospital.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (hospital.address?.city || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (hospital.address?.country || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const verifiedCount = providers.filter((h: any) => h.isVerified).length
  const countries = new Set(providers.map((h: any) => h.address?.country).filter(Boolean))
  const avgRating = providers.length > 0
    ? (providers.reduce((sum: number, h: any) => sum + (h.rating || 0), 0) / providers.length).toFixed(1)
    : '0'

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading providers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            Verified Hospitals
          </h1>
          <p className="text-muted-foreground">
            Blockchain-verified healthcare providers in your network
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Hospital
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Providers</p>
                <p className="text-2xl font-bold">{providers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold">{verifiedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <Globe className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Countries</p>
                <p className="text-2xl font-bold">{countries.size}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-info/10">
                <Star className="h-6 w-6 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Rating</p>
                <p className="text-2xl font-bold">{avgRating}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search hospitals by name or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Hospitals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHospitals.map((hospital: any) => {
          const approvalRate = hospital.totalClaims > 0
            ? Math.round((hospital.approvedClaims / hospital.totalClaims) * 100)
            : 0
          const location = hospital.address
            ? `${hospital.address.city || ''}${hospital.address.city && hospital.address.country ? ', ' : ''}${hospital.address.country || ''}`
            : ''

          return (
            <Card key={hospital.id} className="hover:border-primary/30 transition-colors cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{hospital.name}</CardTitle>
                      {location && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {location}
                        </div>
                      )}
                    </div>
                  </div>
                  {hospital.isVerified && (
                    <Badge variant="verified" className="gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-warning fill-warning" />
                  <span className="font-semibold">{hospital.rating || 'N/A'}</span>
                  <span className="text-muted-foreground text-sm">
                    ({hospital.totalClaims || 0} claims)
                  </span>
                </div>

                {hospital.credentials && hospital.credentials.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Accreditations</p>
                    <div className="flex flex-wrap gap-1">
                      {hospital.credentials.slice(0, 4).map((cred: any, i: number) => (
                        <Badge key={i} variant="outline" className="text-[10px] gap-1">
                          <Award className="h-2.5 w-2.5" />
                          {cred.credentialType || cred.type}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {hospital.specialties && hospital.specialties.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Specialties</p>
                    <div className="flex flex-wrap gap-1">
                      {hospital.specialties.slice(0, 4).map((spec: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-[10px]">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Approval Rate: </span>
                    <span className="font-semibold text-success">{approvalRate}%</span>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {filteredHospitals.length === 0 && (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            No providers found.
          </div>
        )}
      </div>
    </div>
  )
}
