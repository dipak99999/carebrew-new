import { useState } from 'react'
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

type RecordCategory = 'all' | 'lab' | 'imaging' | 'prescription' | 'discharge' | 'vaccination'

interface MedicalRecord {
  id: string
  name: string
  category: RecordCategory
  provider: string
  date: string
  verified: boolean
  blockchainHash?: string
  fileType: string
  fileSize: string
}

const categories = [
  { id: 'all', label: 'All Records', icon: FolderHeart, count: 12 },
  { id: 'lab', label: 'Lab Reports', icon: TestTube, count: 5 },
  { id: 'imaging', label: 'Imaging/Scans', icon: Scan, count: 3 },
  { id: 'prescription', label: 'Prescriptions', icon: Pill, count: 2 },
  { id: 'discharge', label: 'Discharge', icon: ClipboardList, count: 1 },
  { id: 'vaccination', label: 'Vaccination', icon: Syringe, count: 1 },
]

const mockRecords: MedicalRecord[] = [
  {
    id: '1',
    name: 'Complete Blood Count (CBC)',
    category: 'lab',
    provider: 'Apollo Diagnostics',
    date: '2024-01-15',
    verified: true,
    blockchainHash: '0x8f2a3b1c9d4e5f6a7b8c9d0e1f2a3b4c',
    fileType: 'PDF',
    fileSize: '245 KB',
  },
  {
    id: '2',
    name: 'Chest X-Ray',
    category: 'imaging',
    provider: 'City Hospital Radiology',
    date: '2024-01-10',
    verified: true,
    blockchainHash: '0x7c1b9a2d8e3f4a5b6c7d8e9f0a1b2c3d',
    fileType: 'DICOM',
    fileSize: '2.4 MB',
  },
  {
    id: '3',
    name: 'Lipid Panel',
    category: 'lab',
    provider: 'Apollo Diagnostics',
    date: '2024-01-05',
    verified: true,
    blockchainHash: '0x6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a',
    fileType: 'PDF',
    fileSize: '189 KB',
  },
  {
    id: '4',
    name: 'ECG Report',
    category: 'lab',
    provider: 'Heart Care Center',
    date: '2024-01-01',
    verified: true,
    blockchainHash: '0x5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f',
    fileType: 'PDF',
    fileSize: '156 KB',
  },
  {
    id: '5',
    name: 'MRI Brain Scan',
    category: 'imaging',
    provider: 'Neuro Imaging Center',
    date: '2023-12-20',
    verified: true,
    blockchainHash: '0x4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e',
    fileType: 'DICOM',
    fileSize: '15.6 MB',
  },
  {
    id: '6',
    name: 'Metformin Prescription',
    category: 'prescription',
    provider: 'Dr. Ahmed Hassan',
    date: '2023-12-15',
    verified: false,
    fileType: 'PDF',
    fileSize: '98 KB',
  },
  {
    id: '7',
    name: 'COVID-19 Vaccination Certificate',
    category: 'vaccination',
    provider: 'Ministry of Health',
    date: '2023-06-10',
    verified: true,
    blockchainHash: '0x3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d',
    fileType: 'PDF',
    fileSize: '125 KB',
  },
  {
    id: '8',
    name: 'Hospital Discharge Summary',
    category: 'discharge',
    provider: 'Apollo Hospital Chennai',
    date: '2023-05-20',
    verified: true,
    blockchainHash: '0x2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d',
    fileType: 'PDF',
    fileSize: '456 KB',
  },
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
  lab: 'bg-primary/10 text-primary',
  imaging: 'bg-secondary/10 text-secondary',
  prescription: 'bg-accent/10 text-accent',
  discharge: 'bg-info/10 text-info',
  vaccination: 'bg-success/10 text-success',
}

export default function HealthWallet() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<RecordCategory>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')

  const filteredRecords = mockRecords.filter(record => {
    const matchesSearch = record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.provider.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || record.category === selectedCategory
    return matchesSearch && matchesCategory
  })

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
        {categories.map((category) => {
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
                    {record.verified && (
                      <Badge variant="verified" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span>{record.provider}</span>
                    <span>{formatDate(record.date)}</span>
                    <span>{record.fileType} • {record.fileSize}</span>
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
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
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
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <h3 className="font-medium mb-1 line-clamp-2">{record.name}</h3>
                <p className="text-sm text-muted-foreground mb-2">{record.provider}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDate(record.date)}</span>
                  {record.verified && (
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
