import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate, truncateHash } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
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
} from 'lucide-react'
import { healthWalletService } from '@/services/health-wallet.service'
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
  fileType: string
  fileSize: number
}

const categories = [
  { id: 'all', label: 'All Records', icon: FolderHeart, count: 12 },
  { id: 'lab', label: 'Lab Reports', icon: TestTube, count: 5 },
  { id: 'imaging', label: 'Imaging/Scans', icon: Scan, count: 3 },
  { id: 'prescription', label: 'Prescriptions', icon: Pill, count: 2 },
  { id: 'discharge', label: 'Discharge', icon: ClipboardList, count: 1 },
  { id: 'vaccination', label: 'Vaccination', icon: Syringe, count: 1 },
]

// Categories will be dynamically calculated from records

const categoryIcons: Record<string, React.ElementType> = {
  lab: TestTube,
  imaging: Scan,
  prescription: Pill,
  discharge: ClipboardList,
  vaccination: Syringe,
  all: FolderHeart,
}

const categoryColors: Record<string, string> = {
  lab: 'bg-primary/10 text-primary',
  imaging: 'bg-secondary/10 text-secondary',
  prescription: 'bg-accent/10 text-accent',
  discharge: 'bg-info/10 text-info',
  vaccination: 'bg-success/10 text-success',
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function HealthWallet() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<RecordCategory>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loading, setLoading] = useState(true)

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

  useEffect(() => {
    loadRecords()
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

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.provider.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || record.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Calculate category counts dynamically
  const categoryCounts = {
    all: records.length,
    lab: records.filter(r => r.category === 'lab').length,
    imaging: records.filter(r => r.category === 'imaging').length,
    prescription: records.filter(r => r.category === 'prescription').length,
    discharge: records.filter(r => r.category === 'discharge').length,
    vaccination: records.filter(r => r.category === 'vaccination').length,
  }

  const updatedCategories = categories.map(cat => ({
    ...cat,
    count: categoryCounts[cat.id as keyof typeof categoryCounts] || 0,
  }))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Health Wallet</h1>
          <p className="text-muted-foreground">
            Manage and share your medical records securely
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/health-wallet/consent-log">
              <Eye className="h-4 w-4 mr-2" />
              Consent Log
            </Link>
          </Button>
          <Button asChild>
            <Link to="/health-wallet/upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload Record
            </Link>
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {updatedCategories.map((category) => {
          const Icon = category.icon
          const isActive = selectedCategory === category.id
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id as RecordCategory)}
              className={cn(
                'category-pill flex items-center gap-2 whitespace-nowrap',
                isActive && 'active'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{category.label}</span>
              <Badge variant="outline" className="ml-1 h-5 px-1.5">
                {category.count}
              </Badge>
            </button>
          )
        })}
      </div>

      {/* Records */}
      {filteredRecords.length === 0 ? (
        <div className="card-dashboard p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No records found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery ? 'Try adjusting your search terms' : 'Upload your first medical record'}
          </p>
          <Button asChild>
            <Link to="/health-wallet/upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload Record
            </Link>
          </Button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="card-dashboard divide-y divide-border">
          {filteredRecords.map((record) => {
            const CategoryIcon = categoryIcons[record.category]
            return (
              <div
                key={record.id}
                className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
              >
                <div className={cn('p-3 rounded-xl', categoryColors[record.category])}>
                  <CategoryIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium truncate">{record.name}</h3>
                    {record.verificationStatus === 'verified' && (
                      <Badge variant="verified" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span>{record.provider}</span>
                    <span>{formatDate(record.recordDate)}</span>
                    <span>{record.fileType} • {formatFileSize(record.fileSize)}</span>
                  </div>
                  {record.blockchainHash && (
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-primary">
                      <LinkIcon className="h-3 w-3" />
                      <code>{truncateHash(record.blockchainHash)}</code>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" asChild>
                    <Link to={`/health-wallet/record/${record.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" asChild>
                    <Link to={`/health-wallet/share?record=${record.id}`}>
                      <Share2 className="h-4 w-4" />
                    </Link>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRecords.map((record) => {
            const CategoryIcon = categoryIcons[record.category]
            return (
              <Card key={record.id} className="p-4 hover:border-primary/20 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className={cn('p-2.5 rounded-xl', categoryColors[record.category])}>
                    <CategoryIcon className="h-5 w-5" />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link to={`/health-wallet/record/${record.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to={`/health-wallet/share?record=${record.id}`}>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </Link>
                      </DropdownMenuItem>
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
                <h3 className="font-medium mb-1 line-clamp-2">{record.name}</h3>
                <p className="text-sm text-muted-foreground mb-2">{record.provider}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDate(record.recordDate)}</span>
                  {record.verificationStatus === 'verified' && (
                    <Badge variant="verified" className="gap-1 text-[10px]">
                      <CheckCircle className="h-2.5 w-2.5" />
                      Verified
                    </Badge>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
