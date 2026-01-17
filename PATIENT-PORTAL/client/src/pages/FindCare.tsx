import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Search,
  Filter,
  MapPin,
  Star,
  CheckCircle,
  Shield,
  Award,
  ChevronRight,
  Heart,
  Building2,
  User,
  Globe,
  DollarSign,
  Scale,
} from 'lucide-react'

interface Provider {
  id: string
  type: 'doctor' | 'hospital'
  name: string
  specialty: string
  location: string
  country: string
  rating: number
  reviewCount: number
  verified: boolean
  accreditations: string[]
  successRate: number
  procedureCount: number
  priceRange: { min: number; max: number }
  avatar?: string
}

const popularSearches = [
  'Cardiac Surgery',
  'Knee Replacement',
  'IVF Treatment',
  'Dental Implants',
  'Spine Surgery',
  'Cancer Treatment',
]

const mockProviders: Provider[] = [
  {
    id: '1',
    type: 'doctor',
    name: 'Dr. Rajesh Patel',
    specialty: 'Interventional Cardiologist',
    location: 'Chennai',
    country: 'India',
    rating: 4.9,
    reviewCount: 234,
    verified: true,
    accreditations: ['JCI', 'NABH'],
    successRate: 98.2,
    procedureCount: 1500,
    priceRange: { min: 8000, max: 15000 },
  },
  {
    id: '2',
    type: 'hospital',
    name: 'Apollo Hospitals',
    specialty: 'Multi-Specialty Hospital',
    location: 'Chennai',
    country: 'India',
    rating: 4.8,
    reviewCount: 1250,
    verified: true,
    accreditations: ['JCI', 'NABH', 'ISO'],
    successRate: 97.5,
    procedureCount: 50000,
    priceRange: { min: 5000, max: 100000 },
  },
  {
    id: '3',
    type: 'doctor',
    name: 'Dr. Somchai Tanaka',
    specialty: 'Dental Surgeon',
    location: 'Bangkok',
    country: 'Thailand',
    rating: 4.7,
    reviewCount: 189,
    verified: true,
    accreditations: ['JCI'],
    successRate: 99.1,
    procedureCount: 3000,
    priceRange: { min: 1500, max: 8000 },
  },
  {
    id: '4',
    type: 'hospital',
    name: 'Bumrungrad International',
    specialty: 'Multi-Specialty Hospital',
    location: 'Bangkok',
    country: 'Thailand',
    rating: 4.9,
    reviewCount: 2100,
    verified: true,
    accreditations: ['JCI', 'ISO'],
    successRate: 98.8,
    procedureCount: 100000,
    priceRange: { min: 3000, max: 80000 },
  },
]

export default function FindCare() {
  const [searchQuery, setSearchQuery] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(true)
  const [selectedCountry, setSelectedCountry] = useState<string>('all')
  const [compareList, setCompareList] = useState<string[]>([])

  const filteredProviders = mockProviders.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         provider.specialty.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesVerified = !verifiedOnly || provider.verified
    const matchesCountry = selectedCountry === 'all' || provider.country === selectedCountry
    return matchesSearch && matchesVerified && matchesCountry
  })

  const toggleCompare = (id: string) => {
    setCompareList(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id].slice(0, 3)
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Find Care</h1>
        <p className="text-muted-foreground">
          Discover verified healthcare providers worldwide
        </p>
      </div>

      {/* Search */}
      <div className="card-dashboard p-6">
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search doctors, hospitals, procedures..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-lg"
          />
        </div>

        {/* Popular Searches */}
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground">Popular:</span>
          {popularSearches.map((search) => (
            <button
              key={search}
              onClick={() => setSearchQuery(search)}
              className="px-3 py-1 rounded-full text-sm bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
            >
              {search}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
          />
          <Shield className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Verified Only</span>
        </label>

        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="text-sm bg-transparent border-0 focus:ring-0 cursor-pointer"
          >
            <option value="all">All Countries</option>
            <option value="India">India</option>
            <option value="Thailand">Thailand</option>
            <option value="Malaysia">Malaysia</option>
            <option value="Singapore">Singapore</option>
          </select>
        </div>

        {compareList.length > 0 && (
          <Button variant="outline" size="sm" asChild>
            <Link to={`/find-care/compare?ids=${compareList.join(',')}`}>
              <Scale className="h-4 w-4 mr-2" />
              Compare ({compareList.length})
            </Link>
          </Button>
        )}
      </div>

      {/* Results */}
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {filteredProviders.length} providers found
        </p>

        {filteredProviders.map((provider) => (
          <div
            key={provider.id}
            className="card-dashboard p-6 hover:border-primary/20 transition-colors"
          >
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={provider.avatar} />
                <AvatarFallback className="text-lg">
                  {provider.type === 'doctor' ? (
                    <User className="h-6 w-6" />
                  ) : (
                    <Building2 className="h-6 w-6" />
                  )}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{provider.name}</h3>
                      {provider.verified && (
                        <Badge variant="verified" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{provider.specialty}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleCompare(provider.id)}
                    className={cn(compareList.includes(provider.id) && 'text-primary')}
                  >
                    <Heart className={cn('h-5 w-5', compareList.includes(provider.id) && 'fill-current')} />
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-4 mb-3 text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {provider.location}, {provider.country}
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-warning text-warning" />
                    <span className="font-medium">{provider.rating}</span>
                    <span className="text-muted-foreground">({provider.reviewCount} reviews)</span>
                  </span>
                </div>

                {/* Accreditations */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {provider.accreditations.map((acc) => (
                    <Badge key={acc} variant="outline" className="gap-1">
                      <Award className="h-3 w-3" />
                      {acc}
                    </Badge>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Success Rate</p>
                    <div className="flex items-center gap-2">
                      <Progress value={provider.successRate} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{provider.successRate}%</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Procedures</p>
                    <p className="text-sm font-medium">{provider.procedureCount.toLocaleString()}+</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Price Range</p>
                    <p className="text-sm font-medium">
                      {formatCurrency(provider.priceRange.min)} - {formatCurrency(provider.priceRange.max)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" asChild className="flex-1">
                    <Link to={`/find-care/provider/${provider.id}`}>
                      View Profile
                    </Link>
                  </Button>
                  <Button asChild className="flex-1">
                    <Link to={`/find-care/request-treatment?provider=${provider.id}`}>
                      Request Treatment
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
