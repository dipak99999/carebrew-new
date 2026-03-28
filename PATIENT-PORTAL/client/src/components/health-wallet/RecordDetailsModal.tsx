import { useState, useEffect } from 'react'
import { formatDate, formatDateTime, truncateHash } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Download,
  Share2,
  Trash2,
  CheckCircle,
  ExternalLink,
  FileText,
  Building2,
  Calendar,
  Clock,
  Shield,
  Copy,
  Eye,
} from 'lucide-react'
import { healthWalletService } from '@/services/health-wallet.service'
import { toast } from 'sonner'

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface RecordDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  recordId: string | null
  onShare?: (recordId: string) => void
  onDeleted?: () => void
}

export default function RecordDetailsModal({ open, onOpenChange, recordId, onShare, onDeleted }: RecordDetailsModalProps) {
  const [record, setRecord] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (open && recordId) {
      loadRecord()
    }
  }, [open, recordId])

  const loadRecord = async () => {
    try {
      setLoading(true)
      const data = await healthWalletService.getRecord(recordId!)
      setRecord(data)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load record:', error)
      toast.error('Failed to load record details')
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const handleDownload = async () => {
    try {
      const { url, filename } = await healthWalletService.downloadRecord(recordId!)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success('Download started')
    } catch (error: any) {
      toast.error('Failed to download record')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this record? This action cannot be undone.')) return
    try {
      await healthWalletService.deleteRecord(recordId!)
      toast.success('Record deleted successfully')
      onOpenChange(false)
      onDeleted?.()
    } catch (error: any) {
      toast.error('Failed to delete record')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : !record ? (
          <div className="flex items-center justify-center h-48">
            <p className="text-muted-foreground">Record not found</p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <DialogTitle className="flex items-center gap-2">
                  {record.name}
                  {record.verificationStatus === 'verified' && (
                    <Badge variant="verified" className="gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                </DialogTitle>
              </div>
              <DialogDescription>{record.provider}</DialogDescription>
            </DialogHeader>

            {/* Action Buttons */}
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-1.5" />
                Download
              </Button>
              <Button variant="outline" size="sm" onClick={() => { onOpenChange(false); onShare?.(recordId!) }}>
                <Share2 className="h-4 w-4 mr-1.5" />
                Share
              </Button>
              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-1.5" />
                Delete
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              {/* Left: Preview + Blockchain */}
              <div className="lg:col-span-3 space-y-4">
                {/* Document Preview */}
                <div className="rounded-xl overflow-hidden border">
                  <div className="aspect-[16/9] bg-muted flex items-center justify-center">
                    <div className="text-center">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">Document Preview</p>
                      <Button variant="outline" size="sm" className="mt-3">
                        <Eye className="h-3.5 w-3.5 mr-1.5" />
                        View Full Document
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Blockchain Verification */}
                <div className="rounded-xl border p-4">
                  <div className="flex items-center gap-2.5 mb-3">
                    <Shield className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Blockchain Verification</h3>
                  </div>

                  {record.verificationStatus === 'verified' && record.blockchainHash ? (
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-success/10 border border-success/20">
                        <div className="flex items-center gap-2 text-success text-sm">
                          <CheckCircle className="h-4 w-4" />
                          <span className="font-semibold">Verified on Blockchain</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Document integrity is cryptographically verified.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 text-sm">
                          <span className="text-muted-foreground">Document Hash</span>
                          <div className="flex items-center gap-1.5">
                            <code className="text-xs text-primary">{truncateHash(record.blockchainHash, 10, 8)}</code>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(record.blockchainHash!)}>
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>

                        {record.blockchainTransactionId && (
                          <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 text-sm">
                            <span className="text-muted-foreground">Transaction ID</span>
                            <div className="flex items-center gap-1.5">
                              <code className="text-xs">{truncateHash(record.blockchainTransactionId, 8, 6)}</code>
                              <a href={`https://sepolia.etherscan.io/tx/${record.blockchainTransactionId}`} target="_blank" rel="noopener noreferrer">
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <ExternalLink className="h-3 w-3" />
                                </Button>
                              </a>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 text-sm">
                          <span className="text-muted-foreground">Network</span>
                          <span>Sepolia Testnet</span>
                        </div>

                        {record.verifiedAt && (
                          <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 text-sm">
                            <span className="text-muted-foreground">Verified At</span>
                            <span>{formatDateTime(record.verifiedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-muted border border-border text-sm text-muted-foreground">
                      {record.verificationStatus === 'pending'
                        ? 'Blockchain verification is in progress...'
                        : 'This document is not verified on blockchain.'}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Document Info */}
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-xl border p-4">
                  <h3 className="font-semibold mb-3">Document Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Provider</p>
                        <p className="text-sm font-medium">{record.provider}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Document Date</p>
                        <p className="text-sm font-medium">{formatDate(record.recordDate)}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Uploaded</p>
                        <p className="text-sm font-medium">{formatDateTime(record.createdAt)}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">File Details</p>
                        <p className="text-sm font-medium">{record.fileType} - {formatFileSize(record.fileSize)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {record.description && (
                  <div className="rounded-xl border p-4">
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-sm text-muted-foreground">{record.description}</p>
                  </div>
                )}

                {record.tags && record.tags.length > 0 && (
                  <div className="rounded-xl border p-4">
                    <h3 className="font-semibold mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {record.tags.map((tag: string) => (
                        <Badge key={tag} variant="secondary" className="text-xs">#{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
