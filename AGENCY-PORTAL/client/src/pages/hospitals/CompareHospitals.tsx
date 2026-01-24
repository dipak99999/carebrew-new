import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  X,
  Star,
  Clock,
  MapPin,
  Award,
  CheckCircle2,
  XCircle,
  Building2,
  TrendingUp,
  DollarSign,
  Users,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useHospitals } from '@/hooks/useHospitals'
import { toast } from 'sonner'

// Types
interface Hospital {
  id: string
  name: string
  logo?: string
  location: {
    city: string
    country: string
  }
  rating?: number
  reviewCount?: number
  responseTime?: string
  accreditations?: string[]
  specialties?: string[]
  established?: number
  bedCount?: number
  successRates?: Record<string, number>
  procedureCosts?: Record<string, { min: number; max: number }>
  highlights?: string[]
}

// Mock Data - Fallback for comparison features not yet in API
const mockComparisonData: Hospital[] = [
  {
    id: 'apollo-chennai',
    name: 'Apollo Hospitals Chennai',
    logo: 'https://ui-avatars.com/api/?name=Apollo+Hospitals&background=0066cc&color=fff&size=128',
    location: { city: 'Chennai', country: 'India' },
    rating: 4.8,
    reviewCount: 2847,
    responseTime: '< 2 hours',
    accreditations: ['JCI', 'NABH', 'NABL'],
    specialties: ['Cardiology', 'Oncology', 'Orthopedics', 'Neurology', 'Transplants'],
    established: 1983,
    bedCount: 550,
    successRates: {
      Cardiology: 98.5,
      Oncology: 92.3,
      Orthopedics: 97.8,
      Neurology: 95.2,
      Transplants: 94.7,
    },
    procedureCosts: {
      'Bypass Surgery': { min: 5000, max: 8000 },
      'Hip Replacement': { min: 6000, max: 9000 },
      'Liver Transplant': { min: 35000, max: 45000 },
      'Knee Replacement': { min: 5500, max: 8500 },
    },
    highlights: [
      'First liver transplant in India',
      'Over 50,000 cardiac surgeries',
      'WHO collaborating center',
    ],
  },
  {
    id: 'bumrungrad',
    name: 'Bumrungrad International Hospital',
    logo: 'https://ui-avatars.com/api/?name=Bumrungrad&background=00a86b&color=fff&size=128',
    location: { city: 'Bangkok', country: 'Thailand' },
    rating: 4.9,
    reviewCount: 4521,
    responseTime: '< 1 hour',
    accreditations: ['JCI', 'HA Thailand', 'ISO 9001'],
    specialties: ['Cardiology', 'Orthopedics', 'Oncology', 'Cosmetic Surgery', 'Fertility'],
    established: 1980,
    bedCount: 580,
    successRates: {
      Cardiology: 99.1,
      Oncology: 93.5,
      Orthopedics: 98.2,
      'Cosmetic Surgery': 99.5,
      Fertility: 65.0,
    },
    procedureCosts: {
      'Bypass Surgery': { min: 12000, max: 18000 },
      'Hip Replacement': { min: 15000, max: 22000 },
      'Liver Transplant': { min: 65000, max: 85000 },
      'Knee Replacement': { min: 14000, max: 20000 },
    },
    highlights: [
      'Largest private hospital in SE Asia',
      'Over 1 million patients annually',
      'JCI accredited since 2002',
    ],
  },
  {
    id: 'fortis-gurgaon',
    name: 'Fortis Memorial Research Institute',
    logo: 'https://ui-avatars.com/api/?name=Fortis&background=e63946&color=fff&size=128',
    location: { city: 'Gurgaon', country: 'India' },
    rating: 4.7,
    reviewCount: 1932,
    responseTime: '< 3 hours',
    accreditations: ['JCI', 'NABH'],
    specialties: ['Liver Transplant', 'Cardiac Sciences', 'Neurosciences', 'Oncology'],
    established: 2001,
    bedCount: 310,
    successRates: {
      'Liver Transplant': 96.0,
      Cardiology: 97.5,
      Neurology: 94.8,
      Oncology: 91.2,
    },
    procedureCosts: {
      'Bypass Surgery': { min: 4500, max: 7500 },
      'Hip Replacement': { min: 5500, max: 8000 },
      'Liver Transplant': { min: 32000, max: 42000 },
      'Knee Replacement': { min: 5000, max: 7500 },
    },
    highlights: [
      'Center of Excellence for Liver Transplant',
      'Advanced robotic surgery center',
      'Multi-organ transplant facility',
    ],
  },
  {
    id: 'medanta',
    name: 'Medanta - The Medicity',
    logo: 'https://ui-avatars.com/api/?name=Medanta&background=7c3aed&color=fff&size=128',
    location: { city: 'Gurgaon', country: 'India' },
    rating: 4.8,
    reviewCount: 3156,
    responseTime: '< 2 hours',
    accreditations: ['JCI', 'NABH', 'NABL'],
    specialties: ['Heart Institute', 'Bone & Joint', 'Kidney & Urology', 'Cancer Institute'],
    established: 2009,
    bedCount: 1600,
    successRates: {
      Cardiology: 98.8,
      Orthopedics: 97.5,
      Urology: 96.2,
      Oncology: 93.0,
    },
    procedureCosts: {
      'Bypass Surgery': { min: 5500, max: 9000 },
      'Hip Replacement': { min: 7000, max: 10000 },
      'Liver Transplant': { min: 38000, max: 50000 },
      'Knee Replacement': { min: 6000, max: 9000 },
    },
    highlights: [
      'Largest multi-specialty hospital',
      'Over 45 super-specialty institutes',
      'Advanced research facility',
    ],
  },
  {
    id: 'mount-elizabeth',
    name: 'Mount Elizabeth Hospital',
    logo: 'https://ui-avatars.com/api/?name=Mount+Elizabeth&background=0891b2&color=fff&size=128',
    location: { city: 'Singapore', country: 'Singapore' },
    rating: 4.9,
    reviewCount: 2103,
    responseTime: '< 1 hour',
    accreditations: ['JCI', 'ISO 9001'],
    specialties: ['Oncology', 'Cardiology', 'Neurology', 'Orthopedics', 'Gastroenterology'],
    established: 1979,
    bedCount: 345,
    successRates: {
      Cardiology: 99.2,
      Oncology: 94.5,
      Orthopedics: 98.5,
      Neurology: 96.8,
    },
    procedureCosts: {
      'Bypass Surgery': { min: 35000, max: 50000 },
      'Hip Replacement': { min: 25000, max: 35000 },
      'Liver Transplant': { min: 150000, max: 200000 },
      'Knee Replacement': { min: 22000, max: 32000 },
    },
    highlights: [
      'Top-ranked hospital in Asia',
      'State-of-the-art cancer center',
      'Renowned cardiac specialists',
    ],
  },
  {
    id: 'asan-medical',
    name: 'Asan Medical Center',
    logo: 'https://ui-avatars.com/api/?name=Asan+Medical&background=4f46e5&color=fff&size=128',
    location: { city: 'Seoul', country: 'South Korea' },
    rating: 4.9,
    reviewCount: 3892,
    responseTime: '< 3 hours',
    accreditations: ['JCI', 'KOIHA'],
    specialties: ['Organ Transplant', 'Cardiology', 'Oncology', 'Gastroenterology'],
    established: 1989,
    bedCount: 2700,
    successRates: {
      Transplants: 97.5,
      Cardiology: 99.0,
      Oncology: 94.0,
      Gastroenterology: 97.2,
    },
    procedureCosts: {
      'Bypass Surgery': { min: 20000, max: 30000 },
      'Hip Replacement': { min: 18000, max: 25000 },
      'Liver Transplant': { min: 80000, max: 120000 },
      'Knee Replacement': { min: 16000, max: 23000 },
    },
    highlights: [
      'World leader in organ transplants',
      'Highest volume liver transplant center',
      'Advanced AI diagnostics',
    ],
  },
]

const comparisonMetrics = [
  'Bypass Surgery',
  'Hip Replacement',
  'Knee Replacement',
  'Liver Transplant',
]

export default function CompareHospitals() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [selectedHospitalIds, setSelectedHospitalIds] = useState<string[]>([])

  // Fetch hospitals from API
  const { data: hospitalsData, isLoading, isError } = useHospitals({ limit: 100 })

  const allHospitals = hospitalsData?.data || []

  // Initialize from URL params
  useEffect(() => {
    const idsParam = searchParams.get('ids')
    if (idsParam && allHospitals.length > 0) {
      const ids = idsParam.split(',').filter((id) => allHospitals.some((h) => h.id === id))
      setSelectedHospitalIds(ids.slice(0, 3))
    }
  }, [searchParams, allHospitals])

  const selectedHospitals = selectedHospitalIds
    .map((id) => {
      const hospital = allHospitals.find((h) => h.id === id)
      if (!hospital) return null
      // Merge with mock data for comparison features
      const mockData = mockComparisonData.find((m) => m.id === id) || {}
      return { ...mockData, ...hospital } as Hospital
    })
    .filter(Boolean) as Hospital[]

  const availableHospitals = allHospitals.filter((h) => !selectedHospitalIds.includes(h.id))

  const addHospital = (hospitalId: string) => {
    if (selectedHospitalIds.length < 3) {
      setSelectedHospitalIds((prev) => [...prev, hospitalId])
    }
  }

  const removeHospital = (hospitalId: string) => {
    setSelectedHospitalIds((prev) => prev.filter((id) => id !== hospitalId))
  }

  // Find best values for highlighting
  const getBestValue = (
    metric: 'rating' | 'responseTime' | 'successRate',
    specialty?: string
  ): string[] => {
    if (selectedHospitals.length === 0) return []

    if (metric === 'rating') {
      const hospitalsWithRating = selectedHospitals.filter((h) => h.rating !== undefined)
      if (hospitalsWithRating.length === 0) return []
      const maxRating = Math.max(...hospitalsWithRating.map((h) => h.rating!))
      return hospitalsWithRating.filter((h) => h.rating === maxRating).map((h) => h.id)
    }

    if (metric === 'responseTime') {
      const hospitalsWithTime = selectedHospitals.filter((h) => h.responseTime)
      if (hospitalsWithTime.length === 0) return []
      const sortedByResponse = [...hospitalsWithTime].sort((a, b) => {
        const getHours = (time: string) => {
          const match = time.match(/(\d+)/)
          return match ? parseInt(match[1]) : 999
        }
        return getHours(a.responseTime!) - getHours(b.responseTime!)
      })
      const fastest = sortedByResponse[0]
      return [fastest.id]
    }

    if (metric === 'successRate' && specialty) {
      const hospitalsWithSpecialty = selectedHospitals.filter((h) => h.successRates?.[specialty])
      if (hospitalsWithSpecialty.length === 0) return []
      const maxRate = Math.max(...hospitalsWithSpecialty.map((h) => h.successRates![specialty] || 0))
      return hospitalsWithSpecialty.filter((h) => h.successRates![specialty] === maxRate).map((h) => h.id)
    }

    return []
  }

  const getLowestCost = (procedure: string): string[] => {
    const hospitalsWithProcedure = selectedHospitals.filter((h) => h.procedureCosts?.[procedure])
    if (hospitalsWithProcedure.length === 0) return []
    const minCost = Math.min(
      ...hospitalsWithProcedure.map((h) => h.procedureCosts![procedure]?.min || Infinity)
    )
    return hospitalsWithProcedure
      .filter((h) => h.procedureCosts![procedure]?.min === minCost)
      .map((h) => h.id)
  }

  const renderStars = (rating?: number) => {
    if (!rating) return <span className="text-muted-foreground">N/A</span>
    return (
      <div className="flex items-center gap-1">
        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        <span className="font-semibold">{rating}</span>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load hospitals</p>
        <Button onClick={() => navigate('/hospitals')} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Hospitals
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => navigate('/hospitals')} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Hospitals
      </Button>

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Compare Hospitals</h1>
        <p className="text-muted-foreground">
          Compare up to 3 hospitals side-by-side to find the best fit for your patients
        </p>
      </div>

      {/* Hospital Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Select Hospitals to Compare
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div key={index}>
                {selectedHospitals[index] ? (
                  <div className="relative rounded-xl border p-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-2"
                      onClick={() => removeHospital(selectedHospitals[index].id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <div className="flex items-center gap-3">
                      {selectedHospitals[index].logo ? (
                        <img
                          src={selectedHospitals[index].logo}
                          alt={selectedHospitals[index].name}
                          className="h-12 w-12 rounded-lg"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-6 w-6 text-primary" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{selectedHospitals[index].name}</p>
                        <p className="text-sm text-muted-foreground">
                          {selectedHospitals[index].location.city},{' '}
                          {selectedHospitals[index].location.country}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-dashed p-4">
                    <Select onValueChange={addHospital}>
                      <SelectTrigger>
                        <SelectValue placeholder="Add hospital" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableHospitals.map((hospital) => (
                          <SelectItem key={hospital.id} value={hospital.id}>
                            <div className="flex items-center gap-2">
                              <span>{hospital.name}</span>
                              <span className="text-muted-foreground">
                                ({hospital.location.country})
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Plus className="h-4 w-4" />
                      <span>Select hospital #{index + 1}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comparison Content */}
      {selectedHospitals.length >= 2 ? (
        <>
          {/* Quick Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Metric</TableHead>
                    {selectedHospitals.map((hospital) => (
                      <TableHead key={hospital.id}>{hospital.name}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Location */}
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        Location
                      </div>
                    </TableCell>
                    {selectedHospitals.map((hospital) => (
                      <TableCell key={hospital.id}>
                        {hospital.location.city}, {hospital.location.country}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Rating */}
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-muted-foreground" />
                        Rating
                      </div>
                    </TableCell>
                    {selectedHospitals.map((hospital) => (
                      <TableCell
                        key={hospital.id}
                        className={
                          getBestValue('rating').includes(hospital.id)
                            ? 'bg-green-50 dark:bg-green-950/30'
                            : ''
                        }
                      >
                        <div className="flex items-center gap-2">
                          {renderStars(hospital.rating)}
                          <span className="text-sm text-muted-foreground">
                            ({hospital.reviewCount.toLocaleString()})
                          </span>
                          {getBestValue('rating').includes(hospital.id) && (
                            <Badge variant="success" className="ml-2">
                              Best
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Response Time */}
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        Response Time
                      </div>
                    </TableCell>
                    {selectedHospitals.map((hospital) => (
                      <TableCell
                        key={hospital.id}
                        className={
                          getBestValue('responseTime').includes(hospital.id)
                            ? 'bg-green-50 dark:bg-green-950/30'
                            : ''
                        }
                      >
                        <div className="flex items-center gap-2">
                          {hospital.responseTime}
                          {getBestValue('responseTime').includes(hospital.id) && (
                            <Badge variant="success">Fastest</Badge>
                          )}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Established */}
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        Established
                      </div>
                    </TableCell>
                    {selectedHospitals.map((hospital) => (
                      <TableCell key={hospital.id}>{hospital.established}</TableCell>
                    ))}
                  </TableRow>

                  {/* Bed Count */}
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        Bed Capacity
                      </div>
                    </TableCell>
                    {selectedHospitals.map((hospital) => (
                      <TableCell key={hospital.id}>{hospital.bedCount}+ beds</TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Accreditations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Accreditations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Accreditation</TableHead>
                    {selectedHospitals.map((hospital) => (
                      <TableHead key={hospital.id}>{hospital.name}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {['JCI', 'NABH', 'NABL', 'ISO 9001', 'HA Thailand', 'KOIHA', 'MSQH'].map(
                    (accreditation) => {
                      const hasAny = selectedHospitals.some((h) =>
                        h.accreditations.includes(accreditation)
                      )
                      if (!hasAny) return null
                      return (
                        <TableRow key={accreditation}>
                          <TableCell className="font-medium">{accreditation}</TableCell>
                          {selectedHospitals.map((hospital) => (
                            <TableCell key={hospital.id}>
                              {hospital.accreditations.includes(accreditation) ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <XCircle className="h-5 w-5 text-gray-300" />
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      )
                    }
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Specialties */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Specialties & Success Rates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Specialty</TableHead>
                    {selectedHospitals.map((hospital) => (
                      <TableHead key={hospital.id}>{hospital.name}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    'Cardiology',
                    'Oncology',
                    'Orthopedics',
                    'Neurology',
                    'Transplants',
                    'Fertility',
                    'Cosmetic Surgery',
                    'Gastroenterology',
                    'Urology',
                  ].map((specialty) => {
                    const hasAny = selectedHospitals.some(
                      (h) =>
                        h.specialties.includes(specialty) ||
                        h.specialties.some((s) => s.toLowerCase().includes(specialty.toLowerCase()))
                    )
                    if (!hasAny) return null
                    return (
                      <TableRow key={specialty}>
                        <TableCell className="font-medium">{specialty}</TableCell>
                        {selectedHospitals.map((hospital) => {
                          const hasSpecialty =
                            hospital.specialties.includes(specialty) ||
                            hospital.specialties.some((s) =>
                              s.toLowerCase().includes(specialty.toLowerCase())
                            )
                          const successRate = hospital.successRates[specialty]
                          const isBest = getBestValue('successRate', specialty).includes(
                            hospital.id
                          )

                          return (
                            <TableCell
                              key={hospital.id}
                              className={isBest ? 'bg-green-50 dark:bg-green-950/30' : ''}
                            >
                              {hasSpecialty ? (
                                <div className="flex items-center gap-2">
                                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  {successRate && (
                                    <>
                                      <span className="font-medium">{successRate}%</span>
                                      {isBest && <Badge variant="success">Best</Badge>}
                                    </>
                                  )}
                                </div>
                              ) : (
                                <XCircle className="h-4 w-4 text-gray-300" />
                              )}
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Procedure Costs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Procedure Costs (USD)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Procedure</TableHead>
                    {selectedHospitals.map((hospital) => (
                      <TableHead key={hospital.id}>{hospital.name}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonMetrics.map((procedure) => (
                    <TableRow key={procedure}>
                      <TableCell className="font-medium">{procedure}</TableCell>
                      {selectedHospitals.map((hospital) => {
                        const cost = hospital.procedureCosts[procedure]
                        const isLowest = getLowestCost(procedure).includes(hospital.id)

                        return (
                          <TableCell
                            key={hospital.id}
                            className={isLowest ? 'bg-green-50 dark:bg-green-950/30' : ''}
                          >
                            {cost ? (
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  ${cost.min.toLocaleString()} - ${cost.max.toLocaleString()}
                                </span>
                                {isLowest && <Badge variant="success">Lowest</Badge>}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Patient Reviews Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Patient Reviews Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                {selectedHospitals.map((hospital) => (
                  <div key={hospital.id} className="rounded-xl border p-4">
                    <div className="flex items-center gap-3">
                      {hospital.logo ? (
                        <img
                          src={hospital.logo}
                          alt={hospital.name}
                          className="h-10 w-10 rounded-lg"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{hospital.name}</p>
                        <div className="flex items-center gap-1">
                          {renderStars(hospital.rating)}
                          {hospital.reviewCount && (
                            <span className="ml-1 text-sm text-muted-foreground">
                              ({hospital.reviewCount.toLocaleString()} reviews)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {hospital.highlights && hospital.highlights.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-muted-foreground">Highlights:</p>
                        <ul className="mt-2 space-y-1">
                          {hospital.highlights.map((highlight, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-sm text-muted-foreground"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <Button
                      variant="outline"
                      className="mt-4 w-full"
                      onClick={() => navigate(`/hospitals/${hospital.id}`)}
                    >
                      View Full Profile
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        // Empty State
        <Card className="py-12">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <Building2 className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Select hospitals to compare</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Please select at least 2 hospitals to start comparing
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
