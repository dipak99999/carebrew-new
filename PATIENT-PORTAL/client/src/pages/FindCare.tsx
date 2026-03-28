import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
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
  Filter,
  ChevronDown,
  ChevronUp,
  Shield,
  Award,
  Users,
  Clock,
  Globe,
  Phone,
  Mail,
  TrendingUp,
  Sparkles,
  BadgeCheck,
  FileText,
  MessageSquare,
  Calendar,
  ArrowRight,
  Grid3X3,
  List,
  SlidersHorizontal,
  XCircle,
  Languages,
  GraduationCap,
  Briefcase,
  Activity,
  Zap
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  findCareService,
  Provider,
  FilterOptions
} from '@/services/find-care.service'

// Quick stats for hero section
const quickStats = [
  { icon: Hospital, label: 'Hospitals', value: '500+', color: 'from-emerald-500 to-emerald-600' },
  { icon: Stethoscope, label: 'Doctors', value: '2,000+', color: 'from-blue-500 to-blue-600' },
  { icon: Shield, label: 'Verified', value: '95%', color: 'from-violet-500 to-violet-600' },
  { icon: Star, label: 'Avg Rating', value: '4.8', color: 'from-amber-500 to-amber-600' }
]

// Popular specialties for quick filter
const popularSpecialties = [
  { name: 'Cardiology', icon: Activity },
  { name: 'Orthopedics', icon: Briefcase },
  { name: 'Oncology', icon: Zap },
  { name: 'Neurology', icon: Sparkles },
  { name: 'Dermatology', icon: User },
  { name: 'Pediatrics', icon: Users }
]

// Enhanced Provider Card Component
const ProviderCard = ({
  provider,
  compareList,
  toggleCompare,
  viewMode
}: {
  provider: Provider
  compareList: string[]
  toggleCompare: (id: string) => void
  viewMode: 'grid' | 'list'
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const isSelected = compareList.includes(provider.id)

  if (viewMode === 'list') {
    return (
      <div className={cn(
        "group relative overflow-hidden rounded-xl border transition-all duration-300",
        isSelected
          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border/60 bg-card hover:border-primary/30 hover:shadow-md"
      )}>
        <div className="p-5">
          <div className="flex items-start gap-4">
            {/* Avatar Section */}
            <div className="relative flex-shrink-0">
              <Avatar className="h-16 w-16 border-2 border-background shadow-md">
                <AvatarImage src={provider.avatar} />
                <AvatarFallback className={cn(
                  "text-white font-semibold",
                  provider.type === 'doctor'
                    ? "bg-gradient-to-br from-blue-500 to-blue-600"
                    : "bg-gradient-to-br from-emerald-500 to-emerald-600"
                )}>
                  {provider.type === 'doctor' ? (
                    <User className="h-6 w-6" />
                  ) : (
                    <Building2 className="h-6 w-6" />
                  )}
                </AvatarFallback>
              </Avatar>
              {provider.verified && (
                <div className="absolute -bottom-1 -right-1 bg-primary text-white rounded-full p-1 shadow-md">
                  <BadgeCheck className="h-3.5 w-3.5" />
                </div>
              )}
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-base text-foreground truncate">{provider.name}</h3>
                    {provider.verified && (
                      <Badge variant="secondary" className="gap-1 text-xs bg-primary/10 text-primary border-0">
                        <Shield className="h-3 w-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{provider.specialty || 'Healthcare Provider'}</p>

                  {/* Location */}
                  {(provider.city || provider.country) && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                      <span>{[provider.city, provider.country].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2">
                  <Button
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className={cn("h-9 gap-1.5", isSelected && "bg-primary")}
                    onClick={() => toggleCompare(provider.id)}
                  >
                    <Heart className={cn("h-4 w-4", isSelected && "fill-current")} />
                    {isSelected ? 'Selected' : 'Compare'}
                  </Button>
                </div>
              </div>

              {/* Stats Row */}
              <div className="flex flex-wrap items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-4 w-4",
                          star <= Math.floor(Number(provider.rating || 0))
                            ? "fill-amber-400 text-amber-400"
                            : "fill-muted text-muted"
                        )}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-sm">{Number(provider.rating || 0).toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">({provider.reviewCount || 0} reviews)</span>
                </div>

                {provider.successRate && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <TrendingUp className="h-4 w-4 text-success" />
                    <span className="font-medium">{Math.round(Number(provider.successRate))}%</span>
                    <span className="text-muted-foreground">success</span>
                  </div>
                )}

                {provider.yearsOfExperience && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">{provider.yearsOfExperience} years</span>
                    <span className="text-muted-foreground">experience</span>
                  </div>
                )}

                {provider.patientCount && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Users className="h-4 w-4 text-violet-500" />
                    <span className="font-medium">{provider.patientCount.toLocaleString()}</span>
                    <span className="text-muted-foreground">patients</span>
                  </div>
                )}
              </div>

              {/* Expandable Details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-border/60 space-y-3 animate-fade-in">
                  {/* Accreditations */}
                  {provider.accreditations && provider.accreditations.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Award className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Accreditations</p>
                        <div className="flex flex-wrap gap-1.5">
                          {provider.accreditations.map((acc, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {acc}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {provider.languagesSpoken && provider.languagesSpoken.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Languages className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Languages</p>
                        <p className="text-sm">{provider.languagesSpoken.join(', ')}</p>
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {provider.education && (
                    <div className="flex items-start gap-2">
                      <GraduationCap className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Education</p>
                        <p className="text-sm">{provider.education}</p>
                      </div>
                    </div>
                  )}

                  {/* Contact Info */}
                  <div className="flex flex-wrap gap-4">
                    {provider.phone && (
                      <div className="flex items-center gap-1.5 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{provider.phone}</span>
                      </div>
                    )}
                    {provider.email && (
                      <div className="flex items-center gap-1.5 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{provider.email}</span>
                      </div>
                    )}
                    {provider.website && (
                      <div className="flex items-center gap-1.5 text-sm">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <a href={provider.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          Website
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions Row */}
              <div className="flex items-center gap-3 mt-4">
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-xs font-medium",
                    provider.type === 'hospital'
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                      : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                  )}
                >
                  {provider.type === 'hospital' ? (
                    <><Building2 className="h-3 w-3 mr-1" /> Hospital</>
                  ) : (
                    <><User className="h-3 w-3 mr-1" /> Doctor</>
                  )}
                </Badge>

                <div className="flex-1" />

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <>Less <ChevronUp className="h-3 w-3 ml-1" /></>
                  ) : (
                    <>More <ChevronDown className="h-3 w-3 ml-1" /></>
                  )}
                </Button>

                <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                  <Link to={`/find-care/provider/${provider.id}`}>
                    <FileText className="h-3.5 w-3.5 mr-1.5" />
                    View Profile
                  </Link>
                </Button>

                <Button size="sm" asChild className="h-8 text-xs bg-gradient-primary hover:opacity-90">
                  <Link to={`/find-care/request-treatment?provider=${provider.id}`}>
                    <Calendar className="h-3.5 w-3.5 mr-1.5" />
                    Request Treatment
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Price Range Footer */}
        {(provider.priceRangeMin || provider.priceRangeMax) && (
          <div className="px-5 py-3 bg-muted/30 border-t border-border/40 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Estimated cost</span>
            <span className="font-semibold text-primary">
              {provider.priceRangeMin && provider.priceRangeMax
                ? `${formatCurrency(Number(provider.priceRangeMin))} - ${formatCurrency(Number(provider.priceRangeMax))}`
                : provider.priceRangeMin
                  ? `From ${formatCurrency(Number(provider.priceRangeMin))}`
                  : 'Contact for pricing'}
            </span>
          </div>
        )}
      </div>
    )
  }

  // Grid View
  return (
    <div className={cn(
      "group relative overflow-hidden rounded-xl border transition-all duration-300 h-full flex flex-col",
      isSelected
        ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
        : "border-border/60 bg-card hover:border-primary/30 hover:shadow-md"
    )}>
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute top-3 left-3 z-10">
          <div className="bg-primary text-white rounded-full p-1.5 shadow-md">
            <Heart className="h-3.5 w-3.5 fill-current" />
          </div>
        </div>
      )}

      {/* Verified badge */}
      {provider.verified && (
        <div className="absolute top-3 right-3 z-10">
          <Badge className="bg-primary/90 text-white border-0 gap-1 text-xs shadow-md">
            <Shield className="h-3 w-3" />
            Verified
          </Badge>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <Avatar className="h-14 w-14 border-2 border-background shadow-md">
            <AvatarImage src={provider.avatar} />
            <AvatarFallback className={cn(
              "text-white font-semibold",
              provider.type === 'doctor'
                ? "bg-gradient-to-br from-blue-500 to-blue-600"
                : "bg-gradient-to-br from-emerald-500 to-emerald-600"
            )}>
              {provider.type === 'doctor' ? (
                <User className="h-5 w-5" />
              ) : (
                <Building2 className="h-5 w-5" />
              )}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base text-foreground truncate">{provider.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{provider.specialty || 'Healthcare Provider'}</p>
            <Badge
              variant="secondary"
              className={cn(
                "text-xs font-medium mt-1.5",
                provider.type === 'hospital'
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-blue-500/10 text-blue-600"
              )}
            >
              {provider.type === 'hospital' ? 'Hospital' : 'Doctor'}
            </Badge>
          </div>
        </div>

        {/* Rating & Location */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-3.5 w-3.5",
                    star <= Math.floor(Number(provider.rating || 0))
                      ? "fill-amber-400 text-amber-400"
                      : "fill-muted text-muted"
                  )}
                />
              ))}
            </div>
            <span className="text-sm font-semibold">{Number(provider.rating || 0).toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({provider.reviewCount || 0})</span>
          </div>

          {(provider.city || provider.country) && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{[provider.city, provider.country].filter(Boolean).join(', ')}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {provider.successRate && (
            <div className="flex items-center gap-1.5 text-xs p-2 rounded-lg bg-success/10">
              <TrendingUp className="h-3.5 w-3.5 text-success" />
              <span className="font-medium">{Math.round(Number(provider.successRate))}% success</span>
            </div>
          )}
          {provider.yearsOfExperience && (
            <div className="flex items-center gap-1.5 text-xs p-2 rounded-lg bg-blue-500/10">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              <span className="font-medium">{provider.yearsOfExperience} yrs exp</span>
            </div>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto pt-3 border-t border-border/40">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted-foreground">Starting from</span>
            <span className="font-bold text-primary">
              {provider.priceRangeMin
                ? formatCurrency(Number(provider.priceRangeMin))
                : 'Contact'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-9 text-xs"
              onClick={() => toggleCompare(provider.id)}
            >
              <Heart className={cn("h-3.5 w-3.5 mr-1.5", isSelected && "fill-primary text-primary")} />
              {isSelected ? 'Remove' : 'Compare'}
            </Button>
            <Button size="sm" asChild className="flex-1 h-9 text-xs bg-gradient-primary hover:opacity-90">
              <Link to={`/find-care/provider/${provider.id}`}>
                View <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FindCare() {
  const [viewType, setViewType] = useState<'all' | 'doctor' | 'hospital'>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [recommendations, setRecommendations] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [compareList, setCompareList] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null)
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'experience' | 'price'>('rating')

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    loadProviders()
    loadFilterOptions()
  }, [])

  // Debounced server-side search when query changes
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => {
      loadProviders()
    }, 400)
    return () => { if (searchTimerRef.current) clearTimeout(searchTimerRef.current) }
  }, [searchQuery, viewType, verifiedOnly, selectedSpecialty, sortBy])

  const loadProviders = async () => {
    try {
      setLoading(true)

      // Use server-side search with filters
      const filters: any = {}
      if (searchQuery.trim()) filters.query = searchQuery.trim()
      if (viewType !== 'all') filters.type = viewType
      if (verifiedOnly) filters.verified = true
      if (selectedSpecialty) filters.specialty = selectedSpecialty
      if (sortBy === 'rating') { filters.sortBy = 'rating'; filters.sortOrder = 'DESC' }
      else if (sortBy === 'experience') { filters.sortBy = 'yearsOfExperience'; filters.sortOrder = 'DESC' }
      else if (sortBy === 'price') { filters.sortBy = 'priceRangeMin'; filters.sortOrder = 'ASC' }
      else if (sortBy === 'reviews') { filters.sortBy = 'reviewCount'; filters.sortOrder = 'DESC' }
      filters.limit = 50

      // Try server-side search first, fallback to recommendations
      try {
        const searchResponse = await findCareService.searchProviders(filters)
        const serverData = searchResponse.data || []

        // Also get recommendations for a combined result
        const recsResponse = await findCareService.getRecommendations(viewType !== 'all' ? viewType : undefined)
        const recsData = recsResponse.data || []

        // Merge: server results first, then recommendations not already in results
        const serverIds = new Set(serverData.map((p: Provider) => p.id))
        const merged = [...serverData, ...recsData.filter((r: Provider) => !serverIds.has(r.id))]
        setRecommendations(merged)
      } catch {
        // Fallback: just use recommendations
        const response = await findCareService.getRecommendations(viewType !== 'all' ? viewType : undefined)
        setRecommendations(response.data || [])
      }
    } catch (error: any) {
      console.error('Failed to load providers:', error)
      setRecommendations([])
    } finally {
      setLoading(false)
    }
  }

  const loadFilterOptions = async () => {
    try {
      const options = await findCareService.getFilterOptions()
      setFilterOptions(options)
    } catch (error) {
      console.error('Failed to load filter options:', error)
    }
  }

  const toggleCompare = (id: string) => {
    setCompareList((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id].slice(0, 3)
    )
  }

  // Filter and sort providers
  const filteredRecommendations = useMemo(() => {
    let filtered = recommendations.filter(r => {
      // Search filter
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

      // Type filter
      if (viewType !== 'all' && r.type !== viewType) return false

      // Verified filter
      if (verifiedOnly && !r.verified) return false

      // Specialty filter
      if (selectedSpecialty) {
        const hasSpecialty = r.specialty?.toLowerCase().includes(selectedSpecialty.toLowerCase()) ||
          r.specialties?.some(s => s.toLowerCase().includes(selectedSpecialty.toLowerCase()))
        if (!hasSpecialty) return false
      }

      return true
    })

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return (Number(b.rating) || 0) - (Number(a.rating) || 0)
        case 'reviews':
          return (b.reviewCount || 0) - (a.reviewCount || 0)
        case 'experience':
          return (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0)
        case 'price':
          return (Number(a.priceRangeMin) || Infinity) - (Number(b.priceRangeMin) || Infinity)
        default:
          return 0
      }
    })

    return filtered
  }, [recommendations, searchQuery, viewType, verifiedOnly, selectedSpecialty, sortBy])

  // Stats for filter counts
  const stats = useMemo(() => {
    const baseFiltered = recommendations.filter(r => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        return (
          (r.name?.toLowerCase().includes(query)) ||
          (r.specialty?.toLowerCase().includes(query)) ||
          (r.city?.toLowerCase().includes(query)) ||
          (r.country?.toLowerCase().includes(query))
        )
      }
      return true
    })

    return {
      total: baseFiltered.length,
      doctors: baseFiltered.filter(r => r.type === 'doctor').length,
      hospitals: baseFiltered.filter(r => r.type === 'hospital').length,
      verified: baseFiltered.filter(r => r.verified).length
    }
  }, [recommendations, searchQuery])

  const clearFilters = () => {
    setSearchQuery('')
    setViewType('all')
    setVerifiedOnly(false)
    setSelectedSpecialty(null)
    setSortBy('rating')
    // loadProviders will be triggered by useEffect watching these state changes
  }

  const hasActiveFilters = searchQuery || viewType !== 'all' || verifiedOnly || selectedSpecialty

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-6 lg:p-8">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-primary/20 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-xl bg-gradient-primary">
                  <Search className="h-5 w-5 text-white" />
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI-Powered Search
                </Badge>
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                Find the Best Care
              </h1>
              <p className="text-muted-foreground text-lg">
                Discover verified healthcare providers, compare credentials, and request treatment with confidence.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {quickStats.map((stat, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border/40 backdrop-blur-sm">
                  <div className={cn("p-2 rounded-lg bg-gradient-to-br", stat.color)}>
                    <stat.icon className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by name, specialty, city, country, or procedure..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-base bg-card/80 backdrop-blur-sm border-border/60 focus:border-primary"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            <Button
              variant={showFilters ? "default" : "outline"}
              className="h-12 px-6 gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {hasActiveFilters && (
                <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  !
                </Badge>
              )}
            </Button>
          </div>

          {/* Quick Specialty Filters */}
          <div className="mt-4 flex flex-wrap gap-2">
            {popularSpecialties.map((specialty) => (
              <Button
                key={specialty.name}
                variant={selectedSpecialty === specialty.name ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1.5 rounded-full"
                onClick={() => setSelectedSpecialty(
                  selectedSpecialty === specialty.name ? null : specialty.name
                )}
              >
                <specialty.icon className="h-3.5 w-3.5" />
                {specialty.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              Advanced Filters
            </h3>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-7">
                <XCircle className="h-3.5 w-3.5 mr-1" />
                Clear All
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Provider Type */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Provider Type</label>
              <div className="flex gap-1">
                <Button
                  variant={viewType === 'all' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 h-8 text-xs"
                  onClick={() => setViewType('all')}
                >
                  All
                </Button>
                <Button
                  variant={viewType === 'doctor' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 h-8 text-xs"
                  onClick={() => setViewType('doctor')}
                >
                  <Stethoscope className="h-3.5 w-3.5 mr-1" />
                  Doctors
                </Button>
                <Button
                  variant={viewType === 'hospital' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 h-8 text-xs"
                  onClick={() => setViewType('hospital')}
                >
                  <Hospital className="h-3.5 w-3.5 mr-1" />
                  Hospitals
                </Button>
              </div>
            </div>

            {/* Verified Filter */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Verification</label>
              <Button
                variant={verifiedOnly ? 'default' : 'outline'}
                size="sm"
                className="w-full h-8 text-xs gap-1.5"
                onClick={() => setVerifiedOnly(!verifiedOnly)}
              >
                <Shield className="h-3.5 w-3.5" />
                Blockchain Verified Only
                {verifiedOnly && <CheckCircle className="h-3.5 w-3.5 ml-auto" />}
              </Button>
            </div>

            {/* Sort By */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Sort By</label>
              <div className="flex gap-1">
                <Button
                  variant={sortBy === 'rating' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 h-8 text-xs"
                  onClick={() => setSortBy('rating')}
                >
                  <Star className="h-3.5 w-3.5 mr-1" />
                  Rating
                </Button>
                <Button
                  variant={sortBy === 'experience' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 h-8 text-xs"
                  onClick={() => setSortBy('experience')}
                >
                  <Clock className="h-3.5 w-3.5 mr-1" />
                  Exp
                </Button>
                <Button
                  variant={sortBy === 'price' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 h-8 text-xs"
                  onClick={() => setSortBy('price')}
                >
                  $
                </Button>
              </div>
            </div>

            {/* Specialty Dropdown */}
            {filterOptions?.specialties && filterOptions.specialties.length > 0 && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">Specialty</label>
                <select
                  value={selectedSpecialty || ''}
                  onChange={(e) => setSelectedSpecialty(e.target.value || null)}
                  className="w-full h-8 text-xs rounded-md border border-input bg-background px-3"
                >
                  <option value="">All Specialties</option>
                  {filterOptions.specialties.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compare Bar */}
      {compareList.length > 0 && (
        <div className="sticky top-4 z-20 rounded-xl border border-primary/30 bg-primary/5 backdrop-blur-md p-4 shadow-lg animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Scale className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{compareList.length} Provider{compareList.length > 1 ? 's' : ''} Selected</p>
                <p className="text-xs text-muted-foreground">Select up to 3 providers to compare side-by-side</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" onClick={() => setCompareList([])}>
                <X className="h-4 w-4 mr-1.5" />
                Clear Selection
              </Button>
              <Button size="sm" asChild className="bg-gradient-primary hover:opacity-90">
                <Link to={`/find-care/compare?ids=${compareList.join(',')}`}>
                  <Scale className="h-4 w-4 mr-1.5" />
                  Compare Now
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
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
            <p className="text-sm text-muted-foreground">
              {loading ? 'Loading...' : `${filteredRecommendations.length} providers found`}
              {hasActiveFilters && ' (filtered)'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Type pills */}
          <div className="hidden sm:flex items-center gap-1 mr-2">
            <Badge
              variant={viewType === 'all' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setViewType('all')}
            >
              All ({stats.total})
            </Badge>
            <Badge
              variant={viewType === 'doctor' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setViewType('doctor')}
            >
              Doctors ({stats.doctors})
            </Badge>
            <Badge
              variant={viewType === 'hospital' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setViewType('hospital')}
            >
              Hospitals ({stats.hospitals})
            </Badge>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center border border-border rounded-lg p-0.5">
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 w-7 p-0"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 w-7 p-0"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading providers...</p>
          </div>
        </div>
      ) : filteredRecommendations.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted/50 mb-4">
            <Search className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No providers found</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-4">
            {hasActiveFilters
              ? "Try adjusting your filters or search terms to find more providers."
              : "No active providers available at this time."}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>
              <XCircle className="h-4 w-4 mr-2" />
              Clear All Filters
            </Button>
          )}
        </div>
      ) : (
        <div className={cn(
          viewMode === 'grid'
            ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            : "space-y-4"
        )}>
          {filteredRecommendations.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              compareList={compareList}
              toggleCompare={toggleCompare}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}

      {/* Quick Action - Request Treatment */}
      {filteredRecommendations.length > 0 && (
        <div className="rounded-xl border border-border/60 bg-gradient-to-r from-primary/5 to-secondary/5 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-primary">
              <MessageSquare className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Need Help Choosing?</h3>
              <p className="text-sm text-muted-foreground">
                Contact our care coordinators for personalized provider recommendations.
              </p>
            </div>
          </div>
          <Button size="lg" className="bg-gradient-primary hover:opacity-90 gap-2">
            <Phone className="h-4 w-4" />
            Get Assistance
          </Button>
        </div>
      )}
    </div>
  )
}
