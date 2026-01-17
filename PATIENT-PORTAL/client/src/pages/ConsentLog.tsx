import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDateTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ArrowLeft,
  Search,
  Filter,
  Download,
  Eye,
  Share2,
  Clock,
  XCircle,
  User,
  Building2,
  FileText,
  MoreVertical,
  Shield,
  AlertTriangle,
} from 'lucide-react'

type ConsentStatus = 'active' | 'expired' | 'revoked'
type ConsentType = 'viewed' | 'shared' | 'downloaded'

interface ConsentEntry {
  id: string
  status: ConsentStatus
  type: ConsentType
  recipientName: string
  recipientType: 'doctor' | 'hospital'
  records: string[]
  grantedAt: string
  expiresAt: string
  lastAccessedAt?: string
  accessCount: number
}

const mockConsentLog: ConsentEntry[] = [
  {
    id: '1',
    status: 'active',
    type: 'viewed',
    recipientName: 'Dr. Rajesh Patel',
    recipientType: 'doctor',
    records: ['Complete Blood Count (CBC)'],
    grantedAt: '2024-01-15T10:00:00',
    expiresAt: '2024-01-22T10:00:00',
    lastAccessedAt: '2024-01-16T14:20:00',
    accessCount: 3,
  },
  {
    id: '2',
    status: 'active',
    type: 'shared',
    recipientName: 'Apollo Hospital',
    recipientType: 'hospital',
    records: ['Complete Blood Count (CBC)', 'Chest X-Ray'],
    grantedAt: '2024-01-14T09:00:00',
    expiresAt: '2024-02-14T09:00:00',
    lastAccessedAt: '2024-01-15T11:00:00',
    accessCount: 5,
  },
  {
    id: '3',
    status: 'expired',
    type: 'viewed',
    recipientName: 'City General Hospital',
    recipientType: 'hospital',
    records: ['Chest X-Ray', 'ECG Report'],
    grantedAt: '2024-01-05T14:00:00',
    expiresAt: '2024-01-12T14:00:00',
    lastAccessedAt: '2024-01-10T16:30:00',
    accessCount: 2,
  },
  {
    id: '4',
    status: 'revoked',
    type: 'shared',
    recipientName: 'Dr. Ahmed Hassan',
    recipientType: 'doctor',
    records: ['Lipid Panel'],
    grantedAt: '2024-01-03T10:00:00',
    expiresAt: '2024-01-10T10:00:00',
    lastAccessedAt: undefined,
    accessCount: 0,
  },
]

const statusConfig = {
  active: { label: 'Active', color: 'success', icon: Eye },
  expired: { label: 'Expired', color: 'secondary', icon: Clock },
  revoked: { label: 'Revoked', color: 'destructive', icon: XCircle },
}

export default function ConsentLog() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ConsentStatus | 'all'>('all')

  const filteredEntries = mockConsentLog.filter(entry => {
    const matchesSearch = entry.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.records.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const activeCount = mockConsentLog.filter(e => e.status === 'active').length
  const expiredCount = mockConsentLog.filter(e => e.status === 'expired').length
  const revokedCount = mockConsentLog.filter(e => e.status === 'revoked').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/health-wallet">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Consent Log</h1>
            <p className="text-muted-foreground">
              Track who has accessed your medical records
            </p>
          </div>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <Eye className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-sm text-muted-foreground">Active Shares</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{expiredCount}</p>
              <p className="text-sm text-muted-foreground">Expired</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <XCircle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{revokedCount}</p>
              <p className="text-sm text-muted-foreground">Revoked</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by recipient or record..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'expired', 'revoked'] as const).map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? 'All' : statusConfig[status].label}
            </Button>
          ))}
        </div>
      </div>

      {/* Consent Log Entries */}
      <div className="card-dashboard divide-y divide-border">
        {filteredEntries.length === 0 ? (
          <div className="p-12 text-center">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No consent entries found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try adjusting your search terms' : 'You haven\'t shared any records yet'}
            </p>
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const config = statusConfig[entry.status]
            const StatusIcon = config.icon

            return (
              <div key={entry.id} className="p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      {entry.recipientType === 'doctor' ? (
                        <User className="h-5 w-5" />
                      ) : (
                        <Building2 className="h-5 w-5" />
                      )}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{entry.recipientName}</h3>
                          <Badge variant={config.color as any} className="gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {config.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>Granted: {formatDateTime(entry.grantedAt)}</span>
                          <span>|</span>
                          <span>Expires: {formatDateTime(entry.expiresAt)}</span>
                        </div>
                      </div>

                      {entry.status === 'active' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-destructive">
                              <XCircle className="h-4 w-4 mr-2" />
                              Revoke Access
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>

                    {/* Records */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      {entry.records.map((record, idx) => (
                        <Badge key={idx} variant="outline" className="gap-1">
                          <FileText className="h-3 w-3" />
                          {record}
                        </Badge>
                      ))}
                    </div>

                    {/* Access Info */}
                    <div className="flex items-center gap-4 text-sm">
                      {entry.lastAccessedAt ? (
                        <span className="text-muted-foreground">
                          Last accessed: {getRelativeTime(entry.lastAccessedAt)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Never accessed</span>
                      )}
                      <span className="text-muted-foreground">|</span>
                      <span className="text-muted-foreground">
                        Total views: {entry.accessCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
