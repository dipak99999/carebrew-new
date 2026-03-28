import { useState, useEffect } from 'react'
import { formatDateTime, truncateHash } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Search,
  Eye,
  Clock,
  XCircle,
  User,
  Building2,
  FileText,
  MoreVertical,
  Shield,
  ExternalLink,
  History,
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

interface ConsentLogModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ConsentLogModal({ open, onOpenChange }: ConsentLogModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ConsentStatus | 'all'>('all')
  const [consentLog, setConsentLog] = useState<ConsentEntry[]>([])
  const [loading, setLoading] = useState(true)

  const handleRevokeAccess = async (shareId: string) => {
    if (!confirm('Are you sure you want to revoke access to this record?')) return
    try {
      await healthWalletService.revokeShare(shareId, 'User revoked access')
      toast.success('Access revoked successfully')
      loadConsentLogs()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to revoke access')
    }
  }

  useEffect(() => {
    if (open) loadConsentLogs()
  }, [open])

  const loadConsentLogs = async () => {
    try {
      setLoading(true)
      const shares = await healthWalletService.getShares()
      const entries: ConsentEntry[] = shares.map((share: any) => {
        let status: ConsentStatus = 'active'
        const now = new Date()
        const expiresAt = new Date(share.expiresAt)
        if (share.status === 'revoked') status = 'revoked'
        else if (expiresAt < now) status = 'expired'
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Consent Log
          </DialogTitle>
          <DialogDescription>Track who has accessed your medical records</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2.5 p-3 rounded-lg border">
                <div className="p-1.5 rounded-md bg-success/10"><Eye className="h-4 w-4 text-success" /></div>
                <div>
                  <p className="text-lg font-bold">{activeCount}</p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg border">
                <div className="p-1.5 rounded-md bg-muted"><Clock className="h-4 w-4 text-muted-foreground" /></div>
                <div>
                  <p className="text-lg font-bold">{expiredCount}</p>
                  <p className="text-xs text-muted-foreground">Expired</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg border">
                <div className="p-1.5 rounded-md bg-destructive/10"><XCircle className="h-4 w-4 text-destructive" /></div>
                <div>
                  <p className="text-lg font-bold">{revokedCount}</p>
                  <p className="text-xs text-muted-foreground">Revoked</p>
                </div>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input type="search" placeholder="Search by recipient or record..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 text-sm" />
              </div>
              <div className="flex gap-1.5">
                {(['all', 'active', 'expired', 'revoked'] as const).map((status) => (
                  <Button key={status} variant={statusFilter === status ? 'secondary' : 'outline'} size="sm" className="h-9 text-xs" onClick={() => setStatusFilter(status)}>
                    {status === 'all' ? 'All' : statusConfig[status].label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Entries */}
            <div className="rounded-xl border divide-y divide-border max-h-[45vh] overflow-y-auto">
              {filteredEntries.length === 0 ? (
                <div className="p-8 text-center">
                  <Shield className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <h3 className="font-semibold mb-1">No consent entries found</h3>
                  <p className="text-sm text-muted-foreground">
                    {searchQuery ? 'Try adjusting your search terms' : "You haven't shared any records yet"}
                  </p>
                </div>
              ) : (
                filteredEntries.map((entry) => {
                  const config = statusConfig[entry.status]
                  const StatusIcon = config.icon
                  return (
                    <div key={entry.id} className="p-3 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="text-xs">
                            {entry.recipientType === 'doctor' ? <User className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h4 className="text-sm font-semibold">{entry.recipientName}</h4>
                                <Badge variant={config.color as any} className="gap-0.5 text-[10px] px-1.5 py-0">
                                  <StatusIcon className="h-2.5 w-2.5" /> {config.label}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                                <span>Granted: {formatDateTime(entry.grantedAt)}</span>
                                <span>Expires: {formatDateTime(entry.expiresAt)}</span>
                              </div>
                            </div>
                            {entry.status === 'active' && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-7 w-7"><MoreVertical className="h-3.5 w-3.5" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem className="text-destructive text-xs" onClick={() => handleRevokeAccess(entry.id)}>
                                    <XCircle className="h-3.5 w-3.5 mr-1.5" /> Revoke Access
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            <Badge variant="outline" className="gap-0.5 text-[10px] px-1.5 py-0">
                              <FileText className="h-2.5 w-2.5" /> {entry.recordName}
                            </Badge>
                          </div>
                          {entry.consentBlockchainHash && (
                            <div className="mt-2 space-y-1">
                              <div className="flex items-center gap-1.5 text-[10px]">
                                <Shield className="h-3 w-3 text-success" />
                                <span className="font-medium text-success">Consent on blockchain</span>
                              </div>
                              <div className="pl-4 space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                  <span>Hash:</span>
                                  <code className="text-primary">{truncateHash(entry.consentBlockchainHash, 8, 6)}</code>
                                </div>
                                {entry.consentTransactionId && (
                                  <a href={`https://sepolia.etherscan.io/tx/${entry.consentTransactionId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] text-primary hover:underline">
                                    <ExternalLink className="h-2.5 w-2.5" /> View on Etherscan
                                  </a>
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
        )}
      </DialogContent>
    </Dialog>
  )
}
