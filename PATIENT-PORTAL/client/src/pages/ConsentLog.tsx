import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDateTime, truncateHash } from '@/lib/utils'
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
  ExternalLink,
} from 'lucide-react'
import { healthWalletService } from '@/services/health-wallet.service'
import { toast } from 'sonner'

type ConsentStatus = 'active' | 'expired' | 'revoked'

interface ConsentEntry {
  id: string
  status: ConsentStatus
  recipientName: string
  recipientType: string
  recordName: string
  grantedAt: string
  expiresAt: string
  consentBlockchainHash?: string
  consentTransactionId?: string
}

const statusConfig = {
  active: { label: 'Active', color: 'success', icon: Eye },
  expired: { label: 'Expired', color: 'secondary', icon: Clock },
  revoked: { label: 'Revoked', color: 'destructive', icon: XCircle },
}

export default function ConsentLog() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ConsentStatus | 'all'>('all')
  const [consentLog, setConsentLog] = useState<ConsentEntry[]>([])
  const [loading, setLoading] = useState(true)

  const handleRevokeAccess = async (shareId: string) => {
    if (!confirm('Are you sure you want to revoke access to this record?')) {
      return
    }
    try {
      await healthWalletService.revokeShare(shareId, 'User revoked access')
      toast.success('Access revoked successfully')
      loadConsentLogs()
    } catch (error: any) {
      console.error('Failed to revoke access:', error)
      toast.error(error.response?.data?.message || 'Failed to revoke access')
    }
  }

  useEffect(() => {
    loadConsentLogs()
  }, [])

  const loadConsentLogs = async () => {
    try {
      setLoading(true)
      const shares = await healthWalletService.getShares()

      // Map shares to consent entries with status calculation
      const entries: ConsentEntry[] = shares.map((share: any) => {
        let status: ConsentStatus = 'active'
        const now = new Date()
        const expiresAt = new Date(share.expiresAt)

        if (share.status === 'revoked') {
          status = 'revoked'
        } else if (expiresAt < now) {
          status = 'expired'
        }

        return {
          id: share.id,
          status,
          recipientName: share.grantedToName,
          recipientType: share.recipientType,
          recordName: share.record?.name || 'Record',
          grantedAt: share.grantedAt,
          expiresAt: share.expiresAt,
          consentBlockchainHash: share.consentBlockchainHash,
          consentTransactionId: share.consentTransactionId,
        }
      })

      setConsentLog(entries)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load consent logs:', error)
      toast.error('Failed to load consent logs')
      setLoading(false)
    }
  }

  const filteredEntries = consentLog.filter(entry => {
    const matchesSearch = entry.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.recordName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const activeCount = consentLog.filter(e => e.status === 'active').length
  const expiredCount = consentLog.filter(e => e.status === 'expired').length
  const revokedCount = consentLog.filter(e => e.status === 'revoked').length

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
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleRevokeAccess(entry.id)}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Revoke Access
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>

                    {/* Record */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge variant="outline" className="gap-1">
                        <FileText className="h-3 w-3" />
                        {entry.recordName}
                      </Badge>
                    </div>

                    {/* Blockchain Info */}
                    {entry.consentBlockchainHash && (
                      <div className="space-y-2 mt-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Shield className="h-3 w-3 text-success" />
                          <span className="font-medium text-success">Consent recorded on blockchain</span>
                        </div>
                        <div className="pl-5 space-y-1">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>Hash:</span>
                            <code className="text-primary">{truncateHash(entry.consentBlockchainHash, 8, 6)}</code>
                          </div>
                          {entry.consentTransactionId && (
                            <div className="flex items-center gap-2 text-xs">
                              <a
                                href={`https://sepolia.etherscan.io/tx/${entry.consentTransactionId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-primary hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>View on Etherscan</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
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
