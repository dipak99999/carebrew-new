import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

// Mock data
const mockHospitals = [
  {
    id: '1',
    name: 'Apollo Hospital',
    location: 'Chennai, India',
    country: 'India',
    accreditations: ['JCI', 'NABH', 'ISO 9001'],
    specialties: ['Cardiac', 'Oncology', 'Orthopedics'],
    rating: 4.8,
    totalClaims: 1250,
    approvalRate: 92,
    verifiedAt: '2023-06-15',
    blockchainVerified: true,
  },
  {
    id: '2',
    name: 'Bumrungrad International',
    location: 'Bangkok, Thailand',
    country: 'Thailand',
    accreditations: ['JCI', 'HA'],
    specialties: ['Cardiac', 'Spine', 'Cosmetic'],
    rating: 4.9,
    totalClaims: 980,
    approvalRate: 94,
    verifiedAt: '2023-05-20',
    blockchainVerified: true,
  },
  {
    id: '3',
    name: 'Mount Elizabeth',
    location: 'Singapore',
    country: 'Singapore',
    accreditations: ['JCI', 'ISO 15189'],
    specialties: ['Oncology', 'Neurology', 'Cardiac'],
    rating: 4.7,
    totalClaims: 750,
    approvalRate: 89,
    verifiedAt: '2023-07-10',
    blockchainVerified: true,
  },
  {
    id: '4',
    name: 'Fortis Healthcare',
    location: 'Mumbai, India',
    country: 'India',
    accreditations: ['NABH', 'ISO 9001'],
    specialties: ['Orthopedics', 'Dental', 'General'],
    rating: 4.5,
    totalClaims: 650,
    approvalRate: 88,
    verifiedAt: '2023-08-05',
    blockchainVerified: true,
  },
  {
    id: '5',
    name: 'Gleneagles Hospital',
    location: 'Kuala Lumpur, Malaysia',
    country: 'Malaysia',
    accreditations: ['JCI', 'MSQH'],
    specialties: ['Cardiac', 'IVF', 'Oncology'],
    rating: 4.6,
    totalClaims: 520,
    approvalRate: 90,
    verifiedAt: '2023-09-15',
    blockchainVerified: true,
  },
]

export default function VerifiedHospitals() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredHospitals = mockHospitals.filter(hospital =>
    hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hospital.location.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
                <p className="text-sm text-muted-foreground">Total Hospitals</p>
                <p className="text-2xl font-bold">{mockHospitals.length}</p>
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
                <p className="text-2xl font-bold">
                  {mockHospitals.filter(h => h.blockchainVerified).length}
                </p>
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
                <p className="text-2xl font-bold">
                  {new Set(mockHospitals.map(h => h.country)).size}
                </p>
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
                <p className="text-2xl font-bold">
                  {(mockHospitals.reduce((sum, h) => sum + h.rating, 0) / mockHospitals.length).toFixed(1)}
                </p>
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
        {filteredHospitals.map((hospital) => (
          <Card key={hospital.id} className="hover:border-primary/30 transition-colors cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{hospital.name}</CardTitle>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {hospital.location}
                    </div>
                  </div>
                </div>
                {hospital.blockchainVerified && (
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
                <span className="font-semibold">{hospital.rating}</span>
                <span className="text-muted-foreground text-sm">
                  ({hospital.totalClaims} claims)
                </span>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Accreditations</p>
                <div className="flex flex-wrap gap-1">
                  {hospital.accreditations.map((acc, i) => (
                    <Badge key={i} variant="outline" className="text-[10px] gap-1">
                      <Award className="h-2.5 w-2.5" />
                      {acc}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Specialties</p>
                <div className="flex flex-wrap gap-1">
                  {hospital.specialties.map((spec, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px]">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <div className="text-sm">
                  <span className="text-muted-foreground">Approval Rate: </span>
                  <span className="font-semibold text-success">{hospital.approvalRate}%</span>
                </div>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
