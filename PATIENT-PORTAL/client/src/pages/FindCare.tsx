import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  MapPin,
  Star,
  CheckCircle,
  Heart,
  Building2,
  User,
  Scale,
  X,
  Stethoscope,
  Hospital,
  Search,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  findCareService,
  Provider,
} from '@/services/find-care.service'

// Compact Provider Card Component
const ProviderCard = ({
  provider,
  compareList,
  toggleCompare,
}: {
  provider: Provider
  compareList: string[]
  toggleCompare: (id: string) => void
}) => (
  <div className="card-dashboard p-4 hover:border-primary/20 transition-colors">
    <div className="flex items-start gap-3">
      <Avatar className="h-12 w-12">
        <AvatarImage src={provider.avatar} />
        <AvatarFallback>
          {provider.type === 'doctor' ? (
            <User className="h-5 w-5" />
          ) : (
            <Building2 className="h-5 w-5" />
          )}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
              <h3 className="font-semibold text-sm truncate">{provider.name}</h3>
              {provider.verified && (
                <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate">{provider.specialty || 'Healthcare Provider'}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-7 w-7 flex-shrink-0', compareList.includes(provider.id) && 'text-primary')}
            onClick={() => toggleCompare(provider.id)}
          >
            <Heart
              className={cn('h-4 w-4', compareList.includes(provider.id) && 'fill-current')}
            />
          </Button>
        </div>

        {/* Type Badge */}
        <div className="mt-1">
          <Badge variant={provider.type === 'hospital' ? 'secondary' : 'outline'} className="gap-1 text-xs">
            {provider.type === 'hospital' ? (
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

        {/* Location & Rating */}
        <div className="flex items-center gap-3 mt-2 text-xs">
          {(provider.city || provider.country) && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {[provider.city, provider.country].filter(Boolean).join(', ')}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-warning text-warning" />
            <span className="font-medium">{Number(provider.rating || 0).toFixed(1)}</span>
            <span className="text-muted-foreground">({provider.reviewCount || 0})</span>
          </span>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-4 mt-2 text-xs">
          {provider.successRate && (
            <div>
              <span className="text-muted-foreground">Success: </span>
              <span className="font-medium">{Math.round(Number(provider.successRate) || 0)}%</span>
            </div>
          )}
          {provider.yearsOfExperience && (
            <div>
              <span className="text-muted-foreground">Exp: </span>
              <span className="font-medium">{provider.yearsOfExperience} yrs</span>
            </div>
          )}
          <div>
            <span className="text-muted-foreground">Price: </span>
            <span className="font-medium">
              {provider.priceRangeMin
                ? `${formatCurrency(Number(provider.priceRangeMin))}+`
                : 'Contact'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          <Button variant="outline" size="sm" asChild className="flex-1 h-8 text-xs">
            <Link to={`/find-care/provider/${provider.id}`}>View Profile</Link>
          </Button>
          <Button size="sm" asChild className="flex-1 h-8 text-xs">
            <Link to={`/find-care/request-treatment?provider=${provider.id}`}>
              Request
            </Link>
          </Button>
        </div>
      </div>
    </div>
  </div>
)

export default function FindCare() {
  const [viewType, setViewType] = useState<'all' | 'doctor' | 'hospital'>('all')
  const [recommendations, setRecommendations] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [compareList, setCompareList] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadRecommendations()
  }, [])

  const loadRecommendations = async () => {
    try {
      setLoading(true)
      // Always fetch all recommendations, filter locally
      const response = await findCareService.getRecommendations()
      setRecommendations(response.data || [])
    } catch (error: any) {
      console.error('Failed to load recommendations:', error)
      setRecommendations([])
    } finally {
      setLoading(false)
    }
  }

  const toggleCompare = (id: string) => {
    setCompareList((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id].slice(0, 3)
    )
  }

  // Filter by search query and type
  const filteredRecommendations = recommendations.filter(r => {
    // First apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      const matchesSearch =
        (r.name?.toLowerCase().includes(query)) ||
        (r.specialty?.toLowerCase().includes(query)) ||
        (r.city?.toLowerCase().includes(query)) ||
        (r.country?.toLowerCase().includes(query)) ||
        (r.address?.toLowerCase().includes(query)) ||
        (r.specialties?.some(s => s.toLowerCase().includes(query)))
      if (!matchesSearch) return false
    }
    // Then apply type filter
    if (viewType === 'all') return true
    return r.type === viewType
  })

  // Count after search filter (before type filter)
  const searchFiltered = searchQuery.trim()
    ? recommendations.filter(r => {
        const query = searchQuery.toLowerCase()
        return (
          (r.name?.toLowerCase().includes(query)) ||
          (r.specialty?.toLowerCase().includes(query)) ||
          (r.city?.toLowerCase().includes(query)) ||
          (r.country?.toLowerCase().includes(query)) ||
          (r.address?.toLowerCase().includes(query)) ||
          (r.specialties?.some(s => s.toLowerCase().includes(query)))
        )
      })
    : recommendations

  const hospitalCount = searchFiltered.filter(r => r.type === 'hospital').length
  const doctorCount = searchFiltered.filter(r => r.type === 'doctor').length

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Find Care</h1>
        <p className="text-muted-foreground text-sm">
          Discover verified healthcare providers
        </p>
      </div>

      {/* Search Input */}
      <div className="card-dashboard p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name, specialty, city, country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setSearchQuery('')}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        {searchQuery && (
          <p className="text-xs text-muted-foreground mt-2">
            Found {searchFiltered.length} result{searchFiltered.length !== 1 ? 's' : ''} for "{searchQuery}"
          </p>
        )}
      </div>

      {/* Type Filter Buttons */}
      <div className="card-dashboard p-4">
        <div className="flex gap-2">
          <Button
            variant={viewType === 'all' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 h-9"
            onClick={() => setViewType('all')}
          >
            All ({searchFiltered.length})
          </Button>
          <Button
            variant={viewType === 'doctor' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 h-9"
            onClick={() => setViewType('doctor')}
          >
            <Stethoscope className="h-4 w-4 mr-2" />
            Doctors ({doctorCount})
          </Button>
          <Button
            variant={viewType === 'hospital' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 h-9"
            onClick={() => setViewType('hospital')}
          >
            <Hospital className="h-4 w-4 mr-2" />
            Hospitals ({hospitalCount})
          </Button>
        </div>
      </div>

      {/* Compare Bar */}
      {compareList.length > 0 && (
        <div className="card-dashboard p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{compareList.length} selected</span>
            <span className="text-xs text-muted-foreground">(max 3)</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="h-7" onClick={() => setCompareList([])}>
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
            <Button size="sm" className="h-7" asChild>
              <Link to={`/find-care/compare?ids=${compareList.join(',')}`}>
                Compare
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* Recommendations List */}
      <div className="card-dashboard p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10">
            {viewType === 'hospital' ? (
              <Hospital className="h-5 w-5 text-primary" />
            ) : viewType === 'doctor' ? (
              <Stethoscope className="h-5 w-5 text-primary" />
            ) : (
              <Building2 className="h-5 w-5 text-primary" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold">
              {viewType === 'hospital' ? 'Hospitals' : viewType === 'doctor' ? 'Doctors' : 'All Providers'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Loading...' : `${filteredRecommendations.length} active providers`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : filteredRecommendations.length === 0 ? (
          <div className="text-center py-8">
            <Search className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">
              {searchQuery
                ? `No providers found matching "${searchQuery}"`
                : 'No active providers found.'}
            </p>
            {searchQuery && (
              <Button
                variant="link"
                size="sm"
                className="mt-2"
                onClick={() => setSearchQuery('')}
              >
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecommendations.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                compareList={compareList}
                toggleCompare={toggleCompare}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
