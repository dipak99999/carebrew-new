import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Building2,
  Calendar,
  Clock,
  CheckCircle,
  MessageSquare,
  FileText,
  Search,
  Stethoscope,
  Activity,
  Shield,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  XCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  HandshakeIcon,
  History,
  CircleDollarSign,
  Timer,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  Circle,
  Eye,
  Download,
  Blocks,
  ClipboardList
} from 'lucide-react'
import { treatmentsService } from '@/services/treatments.service'
import { toast } from 'sonner'

// Status configuration with enhanced styling
const statusConfig: Record<string, {
  label: string
  color: string
  bgColor: string
  borderColor: string
  icon: any
  description: string
}> = {
  pending: {
    label: 'Awaiting Response',
    color: 'text-amber-600',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    icon: Clock,
    description: 'Waiting for your confirmation'
  },
  confirmed: {
    label: 'Confirmed',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
    icon: CheckCircle,
    description: 'Treatment plan accepted'
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-blue-600',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    icon: Activity,
    description: 'Treatment is underway'
  },
  completed: {
    label: 'Completed',
    color: 'text-slate-600',
    bgColor: 'bg-slate-500/10',
    borderColor: 'border-slate-500/20',
    icon: CheckCircle2,
    description: 'Treatment completed successfully'
  },
  negotiating: {
    label: 'In Negotiation',
    color: 'text-violet-600',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/20',
    icon: MessageSquare,
    description: 'Discussing terms with provider'
  },
  cancelled: {
    label: 'Cancelled',
    color: 'text-red-600',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    icon: XCircle,
    description: 'Treatment was cancelled'
  }
}

// Quick stats for hero section
const getQuickStats = (active: any[], history: any[]) => {
  const totalSpent = history.reduce((sum, t) => sum + (Number(t.totalCost) || 0), 0)
  const pendingCost = active.reduce((sum, t) => sum + (Number(t.totalCost) || 0), 0)

  return [
    {
      icon: ClipboardList,
      label: 'Active Plans',
      value: active.length.toString(),
      color: 'from-blue-500 to-blue-600',
      subtext: pendingCost > 0 ? `${formatCurrency(pendingCost)} pending` : 'No pending costs'
    },
    {
      icon: History,
      label: 'Completed',
      value: history.filter(t => t.status === 'completed').length.toString(),
      color: 'from-emerald-500 to-emerald-600',
      subtext: 'Treatments done'
    },
    {
      icon: CircleDollarSign,
      label: 'Total Spent',
      value: formatCurrency(totalSpent),
      color: 'from-violet-500 to-violet-600',
      subtext: 'On treatments'
    },
    {
      icon: Blocks,
      label: 'On Blockchain',
      value: [...active, ...history].filter(t => t.blockchainHash).length.toString(),
      color: 'from-amber-500 to-amber-600',
      subtext: 'Verified contracts'
    }
  ]
}

// Treatment Card Component
const TreatmentCard = ({
  treatment,
  isHistory = false,
  onAccept,
  onDecline,
  onNegotiate
}: {
  treatment: any
  isHistory?: boolean
  onAccept?: (id: string) => void
  onDecline?: (id: string) => void
  onNegotiate?: (id: string) => void
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [copiedHash, setCopiedHash] = useState(false)

  const config = statusConfig[treatment.status] || statusConfig.pending
  const StatusIcon = config.icon

  // Parse cost breakdown if available
  const costBreakdown = treatment.costBreakdown || null
  const timeline = treatment.timeline || null

  const copyBlockchainHash = () => {
    if (treatment.blockchainHash) {
      navigator.clipboard.writeText(treatment.blockchainHash)
      setCopiedHash(true)
      toast.success('Blockchain hash copied!')
      setTimeout(() => setCopiedHash(false), 2000)
    }
  }

  // Calculate progress for timeline
  const getTimelineProgress = () => {
    if (!timeline || !Array.isArray(timeline)) return 0
    const completed = timeline.filter((step: any) => step.completed).length
    return Math.round((completed / timeline.length) * 100)
  }

  return (
    <div className={cn(
      "group relative overflow-hidden rounded-xl border transition-all duration-300",
      isHistory
        ? "border-border/40 bg-card/50"
        : "border-border/60 bg-card hover:border-primary/30 hover:shadow-lg"
    )}>
      {/* Status indicator bar */}
      <div className={cn("absolute top-0 left-0 right-0 h-1", config.bgColor)} />

      <div className="p-6 pt-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {/* Provider Avatar */}
            <div className="relative flex-shrink-0">
              <Avatar className="h-14 w-14 border-2 border-background shadow-md">
                <AvatarImage src={treatment.hospitalAvatar} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white">
                  <Building2 className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
              {treatment.blockchainHash && (
                <div className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-1 shadow-md">
                  <Blocks className="h-3 w-3" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-foreground truncate">{treatment.procedure}</h3>
              {treatment.diagnosis && (
                <p className="text-sm text-muted-foreground mb-1">Diagnosis: {treatment.diagnosis}</p>
              )}
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" />
                  {treatment.hospital || treatment.hospitalName}
                </span>
                <span className="flex items-center gap-1.5">
                  <Stethoscope className="h-4 w-4" />
                  {treatment.doctor || treatment.doctorName}
                </span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <Badge className={cn(
            "gap-1.5 px-3 py-1.5 text-xs font-medium border",
            config.bgColor,
            config.color,
            config.borderColor
          )}>
            <StatusIcon className="h-3.5 w-3.5" />
            {config.label}
          </Badge>
        </div>

        {/* Key Details Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Date */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30">
            <Calendar className="h-4 w-4 text-primary flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                {isHistory ? 'Completed' : 'Proposed Date'}
              </p>
              <p className="text-sm font-semibold truncate">
                {formatDate(isHistory ? treatment.completedDate : treatment.proposedDate) || 'TBD'}
              </p>
            </div>
          </div>

          {/* Total Cost */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30">
            <CircleDollarSign className="h-4 w-4 text-emerald-500 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Total Cost</p>
              <p className="text-sm font-bold text-emerald-600 truncate">
                {formatCurrency(treatment.totalCost)}
              </p>
            </div>
          </div>

          {/* Duration/Timeline */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30">
            <Timer className="h-4 w-4 text-blue-500 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="text-sm font-semibold truncate">
                {treatment.duration || treatment.estimatedDays ? `${treatment.estimatedDays || treatment.duration} days` : 'N/A'}
              </p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30">
            <MapPin className="h-4 w-4 text-violet-500 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="text-sm font-semibold truncate">
                {treatment.location || treatment.hospitalCity || 'Contact Provider'}
              </p>
            </div>
          </div>
        </div>

        {/* Blockchain Verification */}
        {treatment.blockchainHash && (
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-lg mb-4 border",
            "bg-amber-500/5 border-amber-500/20"
          )}>
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Blocks className="h-4 w-4 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium text-amber-600">Blockchain Verified Contract</p>
                <Badge variant="outline" className="text-[10px] h-4 border-amber-500/30 text-amber-600">
                  Immutable
                </Badge>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <code className="text-xs text-muted-foreground font-mono truncate">
                  {treatment.blockchainHash}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 flex-shrink-0"
                  onClick={copyBlockchainHash}
                >
                  {copiedHash ? (
                    <CheckCircle className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 flex-shrink-0"
                  asChild
                >
                  <a href={`https://explorer.blockchain.com/tx/${treatment.blockchainHash}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Timeline Progress (for active treatments) */}
        {!isHistory && timeline && Array.isArray(timeline) && timeline.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground">Treatment Progress</p>
              <span className="text-xs font-semibold text-primary">{getTimelineProgress()}%</span>
            </div>
            <Progress value={getTimelineProgress()} className="h-2" />
            <div className="flex justify-between mt-2">
              {timeline.slice(0, 4).map((step: any, i: number) => (
                <div key={i} className="flex items-center gap-1 text-xs">
                  {step.completed ? (
                    <CheckCircle2 className="h-3 w-3 text-success" />
                  ) : (
                    <Circle className="h-3 w-3 text-muted-foreground" />
                  )}
                  <span className={step.completed ? 'text-foreground' : 'text-muted-foreground'}>
                    {step.name || step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expandable Details */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t border-border/60 animate-fade-in">
            {/* Cost Breakdown */}
            {costBreakdown && (
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <CircleDollarSign className="h-4 w-4 text-primary" />
                  Cost Breakdown
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(costBreakdown).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                      <span className="text-sm text-muted-foreground capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="text-sm font-medium">{formatCurrency(Number(value))}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Full Timeline */}
            {timeline && Array.isArray(timeline) && timeline.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Timer className="h-4 w-4 text-primary" />
                  Treatment Timeline
                </h4>
                <div className="space-y-2">
                  {timeline.map((step: any, i: number) => (
                    <div
                      key={i}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg",
                        step.completed ? "bg-success/10" : "bg-muted/30"
                      )}
                    >
                      <div className={cn(
                        "p-1.5 rounded-full",
                        step.completed ? "bg-success text-white" : "bg-muted"
                      )}>
                        {step.completed ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={cn(
                          "text-sm font-medium",
                          step.completed ? "text-foreground" : "text-muted-foreground"
                        )}>
                          {step.name || step.label}
                        </p>
                        {step.date && (
                          <p className="text-xs text-muted-foreground">{formatDate(step.date)}</p>
                        )}
                      </div>
                      {step.completed && step.completedDate && (
                        <span className="text-xs text-success">Completed</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Provider Contact */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                Provider Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {treatment.hospitalPhone && (
                  <a
                    href={`tel:${treatment.hospitalPhone}`}
                    className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-primary" />
                    <span className="text-sm">{treatment.hospitalPhone}</span>
                  </a>
                )}
                {treatment.hospitalEmail && (
                  <a
                    href={`mailto:${treatment.hospitalEmail}`}
                    className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-primary" />
                    <span className="text-sm truncate">{treatment.hospitalEmail}</span>
                  </a>
                )}
                {treatment.hospitalAddress && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span className="text-sm truncate">{treatment.hospitalAddress}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border/40">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-8"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <>Less Details <ChevronUp className="h-3.5 w-3.5 ml-1" /></>
            ) : (
              <>More Details <ChevronDown className="h-3.5 w-3.5 ml-1" /></>
            )}
          </Button>

          <div className="flex-1" />

          {isHistory ? (
            <>
              <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                <Link to={`/treatments/${treatment.id}`}>
                  <FileText className="h-3.5 w-3.5 mr-1.5" />
                  View Summary
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs">
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Download
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                <Link to={`/treatments/${treatment.id}`}>
                  <Eye className="h-3.5 w-3.5 mr-1.5" />
                  View Details
                </Link>
              </Button>

              {treatment.status === 'pending' && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs border-amber-500/30 text-amber-600 hover:bg-amber-500/10"
                    onClick={() => onNegotiate?.(treatment.id)}
                  >
                    <HandshakeIcon className="h-3.5 w-3.5 mr-1.5" />
                    Negotiate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs border-red-500/30 text-red-600 hover:bg-red-500/10"
                    onClick={() => onDecline?.(treatment.id)}
                  >
                    <ThumbsDown className="h-3.5 w-3.5 mr-1.5" />
                    Decline
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 text-xs bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-90"
                    onClick={() => onAccept?.(treatment.id)}
                  >
                    <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
                    Accept
                  </Button>
                </>
              )}

              {treatment.status === 'confirmed' && (
                <Button size="sm" asChild className="h-8 text-xs bg-gradient-primary">
                  <Link to={`/messages?provider=${treatment.hospitalId}`}>
                    <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                    Message Provider
                  </Link>
                </Button>
              )}

              {treatment.status === 'in_progress' && (
                <Button size="sm" asChild className="h-8 text-xs bg-gradient-primary">
                  <Link to={`/treatments/${treatment.id}`}>
                    <Activity className="h-3.5 w-3.5 mr-1.5" />
                    Track Progress
                  </Link>
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Empty State Component
const EmptyState = ({ type }: { type: 'active' | 'history' }) => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted/50 mb-4">
      {type === 'active' ? (
        <ClipboardList className="h-10 w-10 text-muted-foreground/50" />
      ) : (
        <History className="h-10 w-10 text-muted-foreground/50" />
      )}
    </div>
    <h3 className="text-lg font-semibold mb-2">
      {type === 'active' ? 'No Active Treatment Plans' : 'No Treatment History'}
    </h3>
    <p className="text-muted-foreground max-w-md mx-auto mb-6">
      {type === 'active'
        ? "You don't have any active treatment plans. Start by finding a healthcare provider and requesting treatment."
        : "Your completed treatments will appear here for easy reference."}
    </p>
    {type === 'active' && (
      <Button asChild className="bg-gradient-primary hover:opacity-90">
        <Link to="/find-care">
          <Search className="h-4 w-4 mr-2" />
          Find Care Providers
        </Link>
      </Button>
    )}
  </div>
)

export default function MyTreatments() {
  const [activeTreatments, setActiveTreatments] = useState<any[]>([])
  const [historyTreatments, setHistoryTreatments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('active')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadTreatments()
  }, [])

  const loadTreatments = async () => {
    try {
      setLoading(true)
      const data = await treatmentsService.getAll()

      const active = data.filter(
        (t: any) => t.status !== 'completed' && t.status !== 'cancelled'
      )
      const history = data.filter(
        (t: any) => t.status === 'completed' || t.status === 'cancelled'
      )

      setActiveTreatments(active)
      setHistoryTreatments(history)
    } catch (error: any) {
      console.error('Failed to load treatments:', error)
      toast.error('Failed to load treatments')
    } finally {
      setLoading(false)
    }
  }

  // Filter treatments based on search
  const filteredActive = useMemo(() => {
    if (!searchQuery.trim()) return activeTreatments
    const query = searchQuery.toLowerCase()
    return activeTreatments.filter(t =>
      t.procedure?.toLowerCase().includes(query) ||
      t.hospital?.toLowerCase().includes(query) ||
      t.hospitalName?.toLowerCase().includes(query) ||
      t.doctor?.toLowerCase().includes(query) ||
      t.doctorName?.toLowerCase().includes(query)
    )
  }, [activeTreatments, searchQuery])

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) return historyTreatments
    const query = searchQuery.toLowerCase()
    return historyTreatments.filter(t =>
      t.procedure?.toLowerCase().includes(query) ||
      t.hospital?.toLowerCase().includes(query) ||
      t.hospitalName?.toLowerCase().includes(query) ||
      t.doctor?.toLowerCase().includes(query) ||
      t.doctorName?.toLowerCase().includes(query)
    )
  }, [historyTreatments, searchQuery])

  // Action handlers
  const handleAccept = async (_id: string) => {
    toast.success('Treatment plan accepted! You will receive a confirmation shortly.')
    // TODO: Implement API call
  }

  const handleDecline = async (_id: string) => {
    toast.info('Treatment plan declined.')
    // TODO: Implement API call
  }

  const handleNegotiate = async (_id: string) => {
    toast.info('Opening negotiation chat...')
    // TODO: Navigate to messages with negotiation context
  }

  const quickStats = useMemo(
    () => getQuickStats(activeTreatments, historyTreatments),
    [activeTreatments, historyTreatments]
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your treatments...</p>
        </div>
      </div>
    )
  }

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
                  <ClipboardList className="h-5 w-5 text-white" />
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
                  <Shield className="h-3 w-3 mr-1" />
                  Blockchain Secured
                </Badge>
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                My Treatments
              </h1>
              <p className="text-muted-foreground text-lg">
                Track your treatment plans, view cost breakdowns, and manage your healthcare journey.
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
            <div className="relative flex-1 max-w-lg">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search treatments by procedure, hospital, or doctor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 h-12 text-base bg-card/80 backdrop-blur-sm border border-border/60 rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setSearchQuery('')}
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              )}
            </div>
            <Button asChild size="lg" className="bg-gradient-primary hover:opacity-90 h-12">
              <Link to="/find-care">
                <Search className="h-4 w-4 mr-2" />
                Find New Care
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-card border border-border/60">
            <TabsTrigger value="active" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Activity className="h-4 w-4" />
              Active Plans
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {filteredActive.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <History className="h-4 w-4" />
              History
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {filteredHistory.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Sort/Filter options could go here */}
        </div>

        <TabsContent value="active" className="space-y-4 mt-6">
          {filteredActive.length === 0 ? (
            <EmptyState type="active" />
          ) : (
            filteredActive.map((treatment) => (
              <TreatmentCard
                key={treatment.id}
                treatment={treatment}
                onAccept={handleAccept}
                onDecline={handleDecline}
                onNegotiate={handleNegotiate}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4 mt-6">
          {filteredHistory.length === 0 ? (
            <EmptyState type="history" />
          ) : (
            filteredHistory.map((treatment) => (
              <TreatmentCard
                key={treatment.id}
                treatment={treatment}
                isHistory
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Actions Banner */}
      {activeTreatments.length > 0 && activeTreatments.some(t => t.status === 'pending') && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-500/10">
              <AlertCircle className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                You have {activeTreatments.filter(t => t.status === 'pending').length} pending treatment plan(s)
              </h3>
              <p className="text-sm text-muted-foreground">
                Review and respond to your treatment proposals to proceed with your healthcare journey.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="border-amber-500/30 text-amber-600 hover:bg-amber-500/10"
            onClick={() => {
              setActiveTab('active')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            Review Now
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      )}

      {/* Help Section */}
      <div className="rounded-xl border border-border/60 bg-gradient-to-r from-primary/5 to-secondary/5 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-gradient-primary">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Need Help Understanding Your Treatment?</h3>
            <p className="text-sm text-muted-foreground">
              Our care coordinators are available to explain your treatment plans and answer questions.
            </p>
          </div>
        </div>
        <Button size="lg" className="bg-gradient-primary hover:opacity-90 gap-2">
          <Phone className="h-4 w-4" />
          Contact Support
        </Button>
      </div>
    </div>
  )
}
