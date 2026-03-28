import { useState, useEffect, useMemo } from 'react'
import { cn, formatDate, truncateHash } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import UploadRecordModal from '@/components/health-wallet/UploadRecordModal'
import RecordDetailsModal from '@/components/health-wallet/RecordDetailsModal'
import ShareRecordsModal from '@/components/health-wallet/ShareRecordsModal'
import ConsentLogModal from '@/components/health-wallet/ConsentLogModal'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Search,
  Upload,
  Filter,
  Grid3X3,
  List,
  FileText,
  TestTube,
  Scan,
  Pill,
  ClipboardList,
  Syringe,
  MoreVertical,
  Eye,
  Share2,
  Download,
  Trash2,
  CheckCircle,
  Link as LinkIcon,
  ChevronRight,
  FolderHeart,
  Shield,
  Sparkles,
  Clock,
  TrendingUp,
  FileCheck,
  AlertTriangle,
  Camera,
  FileUp,
  Building2,
  ExternalLink,
  Activity,
  Lock,
  Zap,
  Users,
  History,
  ArrowUpRight,
  RefreshCw,
  XCircle,
  Database
} from 'lucide-react'
import { healthWalletService, Statistics } from '@/services/health-wallet.service'
import { toast } from 'sonner'

type RecordCategory = 'all' | 'lab' | 'imaging' | 'prescription' | 'discharge' | 'vaccination'

interface MedicalRecord {
  id: string
  name: string
  category: RecordCategory
  provider: string
  recordDate: string
  verificationStatus: 'pending' | 'verified' | 'failed'
  blockchainHash?: string
  blockchainTransactionId?: string
  fileType: string
  fileSize: number
  isAiClassified?: boolean
  description?: string
  tags?: string[]
  createdAt?: string
}

const categories = [
  { id: 'all', label: 'All Records', icon: FolderHeart, count: 12, color: 'from-slate-500 to-slate-600' },
  { id: 'lab', label: 'Lab Reports', icon: TestTube, count: 5, color: 'from-blue-500 to-blue-600' },
  { id: 'imaging', label: 'Imaging/Scans', icon: Scan, count: 3, color: 'from-purple-500 to-purple-600' },
  { id: 'prescription', label: 'Prescriptions', icon: Pill, count: 2, color: 'from-rose-500 to-rose-600' },
  { id: 'discharge', label: 'Discharge', icon: ClipboardList, count: 1, color: 'from-amber-500 to-amber-600' },
  { id: 'vaccination', label: 'Vaccination', icon: Syringe, count: 1, color: 'from-emerald-500 to-emerald-600' },
]

const categoryIcons: Record<string, React.ElementType> = {
  lab: TestTube,
  imaging: Scan,
  prescription: Pill,
  discharge: ClipboardList,
  vaccination: Syringe,
  all: FolderHeart,
}

const categoryColors: Record<string, string> = {
  lab: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  imaging: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  prescription: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  discharge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  vaccination: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  all: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
}

const categoryGradients: Record<string, string> = {
  lab: 'from-blue-500 to-blue-600',
  imaging: 'from-purple-500 to-purple-600',
  prescription: 'from-rose-500 to-rose-600',
  discharge: 'from-amber-500 to-amber-600',
  vaccination: 'from-emerald-500 to-emerald-600',
  all: 'from-slate-500 to-slate-600',
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const verificationStatusConfig = {
  verified: {
    label: 'Verified',
    icon: CheckCircle,
    color: 'text-success',
    bgColor: 'bg-success/10',
    borderColor: 'border-success/20'
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-warning',
    bgColor: 'bg-warning/10',
    borderColor: 'border-warning/20'
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    borderColor: 'border-destructive/20'
  }
}

export default function HealthWallet() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<RecordCategory>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedRecords, setSelectedRecords] = useState<string[]>([])

  // Modal states
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [uploadMethod, setUploadMethod] = useState<'file' | 'camera' | 'fhir'>('file')
  const [recordDetailsModalOpen, setRecordDetailsModalOpen] = useState(false)
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [shareRecordIds, setShareRecordIds] = useState<string[]>([])
  const [consentLogModalOpen, setConsentLogModalOpen] = useState(false)

  const openUploadModal = (method: 'file' | 'camera' | 'fhir' = 'file') => {
    setUploadMethod(method)
    setUploadModalOpen(true)
  }

  const openRecordDetails = (recordId: string) => {
    setSelectedRecordId(recordId)
    setRecordDetailsModalOpen(true)
  }

  const openShareModal = (recordIds: string[]) => {
    setShareRecordIds(recordIds)
    setShareModalOpen(true)
  }

  const handleDownload = async (recordId: string) => {
    try {
      const { url, filename } = await healthWalletService.downloadRecord(recordId)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success('Download started')
    } catch (error: any) {
      console.error('Failed to download record:', error)
      toast.error('Failed to download record')
    }
  }

  const handleDelete = async (recordId: string) => {
    if (!confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
      return
    }
    try {
      await healthWalletService.deleteRecord(recordId)
      toast.success('Record deleted successfully')
      loadRecords()
    } catch (error: any) {
      console.error('Failed to delete record:', error)
      toast.error('Failed to delete record')
    }
  }

  const handleVerifyRecord = async (recordId: string) => {
    try {
      toast.loading('Verifying record on blockchain...')
      const result = await healthWalletService.verifyRecord(recordId)
      toast.dismiss()
      if (result.isValid) {
        toast.success('Record verified successfully on blockchain')
      } else {
        toast.error(result.message || 'Verification failed')
      }
      loadRecords()
    } catch (error: any) {
      toast.dismiss()
      toast.error('Failed to verify record')
    }
  }

  const toggleRecordSelection = (recordId: string) => {
    setSelectedRecords(prev =>
      prev.includes(recordId)
        ? prev.filter(id => id !== recordId)
        : [...prev, recordId]
    )
  }

  useEffect(() => {
    loadRecords()
    loadStatistics()
  }, [])

  const loadRecords = async () => {
    try {
      setLoading(true)
      const data = await healthWalletService.getRecords()
      setRecords(data)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load records:', error)
      toast.error('Failed to load medical records')
      setLoading(false)
    }
  }

  const loadStatistics = async () => {
    try {
      const stats = await healthWalletService.getStatistics()
      setStatistics(stats)
    } catch (error: any) {
      console.error('Failed to load statistics:', error)
      // Set default stats if API fails
      setStatistics({
        totalRecords: 0,
        verifiedRecords: 0,
        unverifiedRecords: 0,
        activeShares: 0,
        totalShares: 0,
        recordsByCategory: [],
        verificationRate: 0
      })
    }
  }

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.provider.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || record.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Calculate category counts dynamically
  const categoryCounts = useMemo(() => ({
    all: records.length,
    lab: records.filter(r => r.category === 'lab').length,
    imaging: records.filter(r => r.category === 'imaging').length,
    prescription: records.filter(r => r.category === 'prescription').length,
    discharge: records.filter(r => r.category === 'discharge').length,
    vaccination: records.filter(r => r.category === 'vaccination').length,
  }), [records])

  const updatedCategories = categories.map(cat => ({
    ...cat,
    count: categoryCounts[cat.id as keyof typeof categoryCounts] || 0,
  }))

  // Calculate verification stats
  const verificationStats = useMemo(() => {
    const verified = records.filter(r => r.verificationStatus === 'verified').length
    const pending = records.filter(r => r.verificationStatus === 'pending').length
    const failed = records.filter(r => r.verificationStatus === 'failed').length
    const total = records.length
    const rate = total > 0 ? Math.round((verified / total) * 100) : 0
    return { verified, pending, failed, total, rate }
  }, [records])

  // Calculate AI classified count
  const aiClassifiedCount = useMemo(() =>
    records.filter(r => r.isAiClassified).length,
    [records]
  )

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <FolderHeart className="h-6 w-6 text-primary animate-pulse" />
          </div>
        </div>
        <p className="text-muted-foreground animate-pulse">Loading your Health Wallet...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Header Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/8 via-secondary/5 to-accent/8 border border-primary/10 p-6">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-primary/15 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-gradient-to-tr from-secondary/15 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            {/* Left side - Title and description */}
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-gradient-primary shadow-lg">
                <FolderHeart className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
                  Health Wallet
                </h1>
                <p className="text-muted-foreground mt-1 max-w-md">
                  Your secure vault for medical records with blockchain verification and AI-powered organization
                </p>
              </div>
            </div>

            {/* Right side - Action buttons */}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setConsentLogModalOpen(true)}>
                <History className="h-4 w-4" />
                Consent Log
              </Button>
              {selectedRecords.length > 0 && (
                <Button variant="secondary" size="sm" className="gap-2" onClick={() => openShareModal(selectedRecords)}>
                  <Share2 className="h-4 w-4" />
                  Share {selectedRecords.length} Selected
                </Button>
              )}
              <Button size="sm" className="gap-2 btn-glow" onClick={() => openUploadModal()}>
                <Upload className="h-4 w-4" />
                Upload Record
              </Button>
            </div>
          </div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            {/* Total Records */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border/40 backdrop-blur-sm">
              <div className="p-2 rounded-lg bg-primary/10">
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{records.length}</p>
                <p className="text-xs text-muted-foreground">Total Records</p>
              </div>
            </div>

            {/* Verified */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border/40 backdrop-blur-sm">
              <div className="p-2 rounded-lg bg-success/10">
                <Shield className="h-4 w-4 text-success" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">{verificationStats.verified}</p>
                  <span className="text-xs text-success font-medium">({verificationStats.rate}%)</span>
                </div>
                <p className="text-xs text-muted-foreground">Blockchain Verified</p>
              </div>
            </div>

            {/* Active Shares */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border/40 backdrop-blur-sm">
              <div className="p-2 rounded-lg bg-accent/10">
                <Users className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{statistics?.activeShares || 0}</p>
                <p className="text-xs text-muted-foreground">Active Shares</p>
              </div>
            </div>

            {/* AI Classified */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border/40 backdrop-blur-sm">
              <div className="p-2 rounded-lg bg-secondary/10">
                <Sparkles className="h-4 w-4 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{aiClassifiedCount}</p>
                <p className="text-xs text-muted-foreground">AI Classified</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Options Quick Access */}
      <div className="card-dashboard p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-secondary/10">
              <Upload className="h-4 w-4 text-secondary" />
            </div>
            <h2 className="font-semibold">Quick Upload</h2>
          </div>
          <button onClick={() => openUploadModal()} className="text-xs text-primary hover:underline flex items-center gap-1">
            All upload options <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => openUploadModal('camera')}
            className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all"
          >
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white group-hover:scale-110 transition-transform">
              <Camera className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium">Scan Document</span>
            <span className="text-[10px] text-muted-foreground">Use camera</span>
          </button>
          <button
            onClick={() => openUploadModal('file')}
            className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all"
          >
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white group-hover:scale-110 transition-transform">
              <FileUp className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium">Upload File</span>
            <span className="text-[10px] text-muted-foreground">PDF, images</span>
          </button>
          <button
            onClick={() => openUploadModal('fhir')}
            className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all"
          >
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white group-hover:scale-110 transition-transform">
              <Building2 className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium">FHIR Import</span>
            <span className="text-[10px] text-muted-foreground">From hospital</span>
          </button>
        </div>
      </div>

      {/* Search and View Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search records by name, provider, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
            className="h-11 w-11"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
            className="h-11 w-11"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={loadRecords}
            className="h-11 gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Categories - Enhanced Visual */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
        {updatedCategories.map((category) => {
          const Icon = category.icon
          const isActive = selectedCategory === category.id
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id as RecordCategory)}
              className={cn(
                'group relative flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 whitespace-nowrap',
                isActive
                  ? 'bg-primary text-primary-foreground border-primary shadow-md'
                  : 'bg-card border-border/50 hover:border-primary/30 hover:bg-primary/5'
              )}
            >
              <div className={cn(
                'p-2 rounded-lg transition-all',
                isActive
                  ? 'bg-white/20'
                  : `bg-gradient-to-br ${category.color} text-white`
              )}>
                <Icon className={cn('h-4 w-4', isActive && 'text-primary-foreground')} />
              </div>
              <div className="text-left">
                <span className={cn(
                  'font-medium text-sm block',
                  !isActive && 'text-foreground'
                )}>{category.label}</span>
                <span className={cn(
                  'text-xs',
                  isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
                )}>{category.count} records</span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Records */}
      {filteredRecords.length === 0 ? (
        <div className="card-dashboard p-12 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 mx-auto flex items-center justify-center mb-4">
            <FileText className="h-10 w-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No records found</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            {searchQuery
              ? 'Try adjusting your search terms or select a different category'
              : 'Upload your first medical record to get started with your digital health wallet'}
          </p>
          <Button className="btn-glow" onClick={() => openUploadModal()}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Your First Record
          </Button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="card-dashboard divide-y divide-border/50">
          {filteredRecords.map((record) => {
            const CategoryIcon = categoryIcons[record.category] || FileText
            const statusConfig = verificationStatusConfig[record.verificationStatus]
            const StatusIcon = statusConfig.icon
            const isSelected = selectedRecords.includes(record.id)

            return (
              <div
                key={record.id}
                className={cn(
                  'flex items-center gap-4 p-4 hover:bg-muted/30 transition-all cursor-pointer',
                  isSelected && 'bg-primary/5 border-l-4 border-l-primary'
                )}
                onClick={() => toggleRecordSelection(record.id)}
              >
                {/* Selection indicator */}
                <div className={cn(
                  'w-5 h-5 rounded border-2 flex items-center justify-center transition-all',
                  isSelected
                    ? 'bg-primary border-primary'
                    : 'border-muted-foreground/30 hover:border-primary/50'
                )}>
                  {isSelected && <CheckCircle className="h-3 w-3 text-white" />}
                </div>

                {/* Category Icon */}
                <div className={cn('p-3 rounded-xl', categoryColors[record.category] || categoryColors.all)}>
                  <CategoryIcon className="h-5 w-5" />
                </div>

                {/* Record Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold truncate">{record.name}</h3>
                    {record.isAiClassified && (
                      <Badge variant="outline" className="gap-1 text-[10px] border-secondary/30 text-secondary">
                        <Sparkles className="h-2.5 w-2.5" />
                        AI
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={cn('gap-1 text-[10px]', statusConfig.color, statusConfig.borderColor)}
                    >
                      <StatusIcon className="h-2.5 w-2.5" />
                      {statusConfig.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {record.provider}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDate(record.recordDate)}
                    </span>
                    <span>{record.fileType} • {formatFileSize(record.fileSize)}</span>
                  </div>
                  {record.blockchainHash && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-primary/5 text-xs">
                        <Database className="h-3 w-3 text-primary" />
                        <code className="text-primary font-mono">{truncateHash(record.blockchainHash)}</code>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            navigator.clipboard.writeText(record.blockchainHash || '')
                            toast.success('Hash copied to clipboard')
                          }}
                          className="ml-1 text-muted-foreground hover:text-primary"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => openRecordDetails(record.id)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => openShareModal([record.id])}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                  {record.verificationStatus === 'pending' && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => handleVerifyRecord(record.id)}
                    >
                      <Shield className="h-4 w-4" />
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleDownload(record.id)}>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(record.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredRecords.map((record) => {
            const CategoryIcon = categoryIcons[record.category] || FileText
            const statusConfig = verificationStatusConfig[record.verificationStatus]
            const StatusIcon = statusConfig.icon
            const isSelected = selectedRecords.includes(record.id)
            const gradient = categoryGradients[record.category] || categoryGradients.all

            return (
              <Card
                key={record.id}
                className={cn(
                  'group relative overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer',
                  isSelected && 'ring-2 ring-primary ring-offset-2'
                )}
                onClick={() => toggleRecordSelection(record.id)}
              >
                {/* Top gradient bar */}
                <div className={cn('h-1.5 w-full bg-gradient-to-r', gradient)} />

                <div className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn(
                      'p-2.5 rounded-xl bg-gradient-to-br',
                      gradient,
                      'text-white shadow-sm'
                    )}>
                      <CategoryIcon className="h-5 w-5" />
                    </div>

                    <div className="relative z-20 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {/* Selection checkbox */}
                      <div
                        className={cn(
                          'w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer',
                          isSelected
                            ? 'bg-primary border-primary'
                            : 'border-muted-foreground/20 group-hover:border-primary/40'
                        )}
                        onClick={() => toggleRecordSelection(record.id)}
                      >
                        {isSelected && <CheckCircle className="h-3 w-3 text-white" />}
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openRecordDetails(record.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openShareModal([record.id])}>
                            <Share2 className="h-4 w-4 mr-2" />
                            Share Record
                          </DropdownMenuItem>
                          {record.verificationStatus === 'pending' && (
                            <DropdownMenuItem onClick={() => handleVerifyRecord(record.id)}>
                              <Shield className="h-4 w-4 mr-2" />
                              Verify on Blockchain
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleDownload(record.id)}>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(record.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                    {record.name}
                  </h3>

                  {/* Provider */}
                  <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {record.provider}
                  </p>

                  {/* Tags/Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {record.isAiClassified && (
                      <Badge variant="outline" className="gap-1 text-[10px] border-secondary/30 text-secondary px-1.5">
                        <Sparkles className="h-2.5 w-2.5" />
                        AI Classified
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={cn('gap-1 text-[10px] px-1.5', statusConfig.color, statusConfig.borderColor)}
                    >
                      <StatusIcon className="h-2.5 w-2.5" />
                      {statusConfig.label}
                    </Badge>
                  </div>

                  {/* Blockchain Hash */}
                  {record.blockchainHash && (
                    <div className="flex items-center gap-1.5 mb-3 p-2 rounded-lg bg-primary/5">
                      <Database className="h-3 w-3 text-primary flex-shrink-0" />
                      <code className="text-[10px] text-primary font-mono truncate">
                        {truncateHash(record.blockchainHash)}
                      </code>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(record.recordDate)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {record.fileType} • {formatFileSize(record.fileSize)}
                    </span>
                  </div>
                </div>

                {/* Hover overlay with quick actions */}
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openRecordDetails(record.id)}>
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      View
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openShareModal([record.id])}>
                      <Share2 className="h-3.5 w-3.5 mr-1" />
                      Share
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Selection Actions Bar */}
      {selectedRecords.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-3 px-4 py-3 rounded-full bg-card border border-border shadow-xl">
            <span className="text-sm font-medium">
              {selectedRecords.length} record{selectedRecords.length > 1 ? 's' : ''} selected
            </span>
            <div className="w-px h-6 bg-border" />
            <Button size="sm" variant="secondary" onClick={() => openShareModal(selectedRecords)}>
              <Share2 className="h-4 w-4 mr-1.5" />
              Share Selected
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedRecords([])}
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Modals */}
      <UploadRecordModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        defaultMethod={uploadMethod}
        onSuccess={() => { loadRecords(); loadStatistics() }}
      />

      <RecordDetailsModal
        open={recordDetailsModalOpen}
        onOpenChange={setRecordDetailsModalOpen}
        recordId={selectedRecordId}
        onShare={(id) => openShareModal([id])}
        onDeleted={() => { loadRecords(); loadStatistics() }}
      />

      <ShareRecordsModal
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
        preSelectedRecordIds={shareRecordIds}
        onSuccess={() => { loadRecords(); loadStatistics(); setSelectedRecords([]) }}
      />

      <ConsentLogModal
        open={consentLogModalOpen}
        onOpenChange={setConsentLogModalOpen}
      />
    </div>
  )
}
