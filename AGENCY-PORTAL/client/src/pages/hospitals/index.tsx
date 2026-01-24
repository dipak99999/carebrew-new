import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Star, Clock, Filter, Building2, GitCompare, Send, Eye, Loader2, AlertCircle } from 'lucide-react'
import { useHospitals } from '@/hooks/useHospitals'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Types
interface Hospital {
  id: string
  name: string
  logo: string
  location: {
    city: string
    country: string
    address: string
  }
  specialties: string[]
  rating: number
  reviewCount: number
  responseTime: string
  accreditations: string[]
  established: number
  bedCount: number
  isVerified: boolean
}

// Mock Data
const mockHospitals: Hospital[] = [
  {
    id: 'apollo-chennai',
    name: 'Apollo Hospitals Chennai',
    logo: 'https://ui-avatars.com/api/?name=Apollo+Hospitals&background=0066cc&color=fff&size=128',
    location: {
      city: 'Chennai',
      country: 'India',
      address: '21 Greams Lane, Off Greams Road',
    },
    specialties: ['Cardiology', 'Oncology', 'Orthopedics', 'Neurology', 'Transplants'],
    rating: 4.8,
    reviewCount: 2847,
    responseTime: '< 2 hours',
    accreditations: ['JCI', 'NABH', 'NABL'],
    established: 1983,
    bedCount: 550,
    isVerified: true,
  },
  {
    id: 'bumrungrad',
    name: 'Bumrungrad International Hospital',
    logo: 'https://ui-avatars.com/api/?name=Bumrungrad&background=00a86b&color=fff&size=128',
    location: {
      city: 'Bangkok',
      country: 'Thailand',
      address: '33 Sukhumvit 3, Wattana',
    },
    specialties: ['Cardiology', 'Orthopedics', 'Oncology', 'Cosmetic Surgery', 'Fertility'],
    rating: 4.9,
    reviewCount: 4521,
    responseTime: '< 1 hour',
    accreditations: ['JCI', 'HA Thailand', 'ISO 9001'],
    established: 1980,
    bedCount: 580,
    isVerified: true,
  },
  {
    id: 'fortis-gurgaon',
    name: 'Fortis Memorial Research Institute',
    logo: 'https://ui-avatars.com/api/?name=Fortis&background=e63946&color=fff&size=128',
    location: {
      city: 'Gurgaon',
      country: 'India',
      address: 'Sector 44, Gurugram',
    },
    specialties: ['Liver Transplant', 'Cardiac Sciences', 'Neurosciences', 'Oncology'],
    rating: 4.7,
    reviewCount: 1932,
    responseTime: '< 3 hours',
    accreditations: ['JCI', 'NABH'],
    established: 2001,
    bedCount: 310,
    isVerified: true,
  },
  {
    id: 'medanta',
    name: 'Medanta - The Medicity',
    logo: 'https://ui-avatars.com/api/?name=Medanta&background=7c3aed&color=fff&size=128',
    location: {
      city: 'Gurgaon',
      country: 'India',
      address: 'CH Baktawar Singh Road, Sector 38',
    },
    specialties: ['Heart Institute', 'Bone & Joint', 'Kidney & Urology', 'Cancer Institute'],
    rating: 4.8,
    reviewCount: 3156,
    responseTime: '< 2 hours',
    accreditations: ['JCI', 'NABH', 'NABL'],
    established: 2009,
    bedCount: 1600,
    isVerified: true,
  },
  {
    id: 'gleneagles',
    name: 'Gleneagles Global Hospitals',
    logo: 'https://ui-avatars.com/api/?name=Gleneagles&background=f59e0b&color=fff&size=128',
    location: {
      city: 'Chennai',
      country: 'India',
      address: '439, Cheran Nagar, Perumbakkam',
    },
    specialties: ['Liver Transplant', 'Kidney Transplant', 'Cardiology', 'Gastroenterology'],
    rating: 4.6,
    reviewCount: 1456,
    responseTime: '< 4 hours',
    accreditations: ['JCI', 'NABH'],
    established: 1999,
    bedCount: 1000,
    isVerified: true,
  },
  {
    id: 'mount-elizabeth',
    name: 'Mount Elizabeth Hospital',
    logo: 'https://ui-avatars.com/api/?name=Mount+Elizabeth&background=0891b2&color=fff&size=128',
    location: {
      city: 'Singapore',
      country: 'Singapore',
      address: '3 Mount Elizabeth',
    },
    specialties: ['Oncology', 'Cardiology', 'Neurology', 'Orthopedics', 'Gastroenterology'],
    rating: 4.9,
    reviewCount: 2103,
    responseTime: '< 1 hour',
    accreditations: ['JCI', 'ISO 9001'],
    established: 1979,
    bedCount: 345,
    isVerified: true,
  },
  {
    id: 'prince-court',
    name: 'Prince Court Medical Centre',
    logo: 'https://ui-avatars.com/api/?name=Prince+Court&background=dc2626&color=fff&size=128',
    location: {
      city: 'Kuala Lumpur',
      country: 'Malaysia',
      address: '39 Jalan Kia Peng',
    },
    specialties: ['Cardiology', 'Oncology', 'Orthopedics', 'Fertility', 'Wellness'],
    rating: 4.7,
    reviewCount: 1876,
    responseTime: '< 2 hours',
    accreditations: ['JCI', 'MSQH'],
    established: 2007,
    bedCount: 277,
    isVerified: true,
  },
  {
    id: 'asan-medical',
    name: 'Asan Medical Center',
    logo: 'https://ui-avatars.com/api/?name=Asan+Medical&background=4f46e5&color=fff&size=128',
    location: {
      city: 'Seoul',
      country: 'South Korea',
      address: '88 Olympic-ro 43-gil, Songpa-gu',
    },
    specialties: ['Organ Transplant', 'Cardiology', 'Oncology', 'Gastroenterology'],
    rating: 4.9,
    reviewCount: 3892,
    responseTime: '< 3 hours',
    accreditations: ['JCI', 'KOIHA'],
    established: 1989,
    bedCount: 2700,
    isVerified: true,
  },
]

const countries = ['All Countries', 'India', 'Thailand', 'Singapore', 'Malaysia', 'South Korea']
const specialties = [
  'All Specialties',
  'Cardiology',
  'Oncology',
  'Orthopedics',
  'Neurology',
  'Transplants',
  'Fertility',
  'Cosmetic Surgery',
]
const accreditations = ['All Accreditations', 'JCI', 'NABH', 'NABL', 'ISO 9001']

export default function PartnerHospitals() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('All Countries')
  const [selectedSpecialty, setSelectedSpecialty] = useState('All Specialties')
  const [selectedAccreditation, setSelectedAccreditation] = useState('All Accreditations')
  const [selectedHospitals, setSelectedHospitals] = useState<string[]>([])

  // Build filters for API
  const filters = useMemo(() => {
    const apiFilters: any = {}

    if (searchQuery) {
      apiFilters.search = searchQuery
    }

    if (selectedCountry && selectedCountry !== 'All Countries') {
      apiFilters.country = selectedCountry
    }

    if (selectedSpecialty && selectedSpecialty !== 'All Specialties') {
      apiFilters.specialty = selectedSpecialty
    }

    if (selectedAccreditation && selectedAccreditation !== 'All Accreditations') {
      apiFilters.accreditation = selectedAccreditation
    }

    return apiFilters
  }, [searchQuery, selectedCountry, selectedSpecialty, selectedAccreditation])

  // Fetch hospitals from API
  const { data, isLoading, isError } = useHospitals(filters)

  const hospitals = data?.data || []

  const toggleHospitalSelection = (hospitalId: string) => {
    setSelectedHospitals((prev) => {
      if (prev.includes(hospitalId)) {
        return prev.filter((id) => id !== hospitalId)
      }
      if (prev.length >= 3) {
        return prev
      }
      return [...prev, hospitalId]
    })
  }

  const handleCompare = () => {
    if (selectedHospitals.length >= 2) {
      navigate(`/hospitals/compare?ids=${selectedHospitals.join(',')}`)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Partner Hospitals</h1>
          <p className="text-muted-foreground">
            Browse and connect with our network of accredited healthcare partners
          </p>
        </div>
        {selectedHospitals.length >= 2 && (
          <Button onClick={handleCompare} className="gap-2">
            <GitCompare className="h-4 w-4" />
            Compare ({selectedHospitals.length})
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by hospital name, location, or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filters:</span>
              </div>
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Specialty" />
                </SelectTrigger>
                <SelectContent>
                  {specialties.map((specialty) => (
                    <SelectItem key={specialty} value={specialty}>
                      {specialty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedAccreditation} onValueChange={setSelectedAccreditation}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Accreditation" />
                </SelectTrigger>
                <SelectContent>
                  {accreditations.map((accreditation) => (
                    <SelectItem key={accreditation} value={accreditation}>
                      {accreditation}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground">Loading hospitals...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load hospitals</h3>
            <p className="text-muted-foreground text-center mb-4">
              There was an error loading the hospital list. Please try again.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Results Count */}
      {!isLoading && !isError && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {hospitals.length} of {data?.total || 0} hospitals
          </p>
          {selectedHospitals.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {selectedHospitals.length} selected for comparison (max 3)
            </p>
          )}
        </div>
      )}

      {/* Hospital Cards Grid */}
      {!isLoading && !isError && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {hospitals.map((hospital: any) => (
          <Card
            key={hospital.id}
            className={`relative transition-all ${
              selectedHospitals.includes(hospital.id)
                ? 'ring-2 ring-primary'
                : 'hover:shadow-md'
            }`}
          >
            {/* Selection Checkbox */}
            <div className="absolute right-4 top-4">
              <input
                type="checkbox"
                checked={selectedHospitals.includes(hospital.id)}
                onChange={() => toggleHospitalSelection(hospital.id)}
                disabled={
                  !selectedHospitals.includes(hospital.id) && selectedHospitals.length >= 3
                }
                className="h-5 w-5 cursor-pointer rounded border-gray-300"
              />
            </div>

            <CardContent className="pt-6">
              {/* Hospital Header */}
              <div className="flex items-start gap-4">
                <img
                  src={hospital.logo}
                  alt={hospital.name}
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{hospital.name}</h3>
                    {hospital.isVerified && (
                      <Badge variant="success" className="shrink-0">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>
                      {hospital.location.city}, {hospital.location.country}
                    </span>
                  </div>
                </div>
              </div>

              {/* Specialties */}
              <div className="mt-4">
                <div className="flex flex-wrap gap-1">
                  {hospital.specialties.slice(0, 3).map((specialty) => (
                    <Badge key={specialty} variant="secondary" className="text-xs">
                      {specialty}
                    </Badge>
                  ))}
                  {hospital.specialties.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{hospital.specialties.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="mt-4 grid grid-cols-2 gap-4 border-t pt-4">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{hospital.rating}</span>
                  <span className="text-sm text-muted-foreground">
                    ({hospital.reviewCount.toLocaleString()})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{hospital.responseTime}</span>
                </div>
              </div>

              {/* Accreditations */}
              <div className="mt-3 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {hospital.accreditations.join(' | ')}
                </span>
              </div>
            </CardContent>

            <CardFooter className="gap-2 border-t bg-muted/20 pt-4">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => navigate(`/hospitals/${hospital.id}`)}
              >
                <Eye className="mr-1 h-4 w-4" />
                View Profile
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => navigate(`/hospitals/${hospital.id}/inquiry`)}
              >
                <Send className="mr-1 h-4 w-4" />
                Send Inquiry
              </Button>
            </CardFooter>
          </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && hospitals.length === 0 && (
        <Card className="py-12">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <Building2 className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No hospitals found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try adjusting your search or filters to find partner hospitals
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery('')
                setSelectedCountry('All Countries')
                setSelectedSpecialty('All Specialties')
                setSelectedAccreditation('All Accreditations')
              }}
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
