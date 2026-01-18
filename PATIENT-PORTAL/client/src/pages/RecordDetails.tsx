import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cn, formatDate, formatDateTime, truncateHash } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Download,
  Share2,
  Trash2,
  CheckCircle,
  Link as LinkIcon,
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

export default function RecordDetails() {
  const { id } = useParams()
  const [record, setRecord] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecord()
  }, [id])

  const loadRecord = async () => {
    try {
      setLoading(true)
      const data = await healthWalletService.getRecord(id!)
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
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!record) {
    return (
      <div className="flex items-center justify-center h-96">
        <p>Record not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/health-wallet">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{record.name}</h1>
              {record.verified && (
                <Badge variant="verified" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">{record.provider}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/health-wallet/share?record=${id}`}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Link>
          </Button>
          <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Document Preview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Document Preview */}
          <div className="card-dashboard overflow-hidden">
            <div className="aspect-[4/3] bg-muted flex items-center justify-center">
              <div className="text-center">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Document Preview</p>
                <Button variant="outline" className="mt-4">
                  <Eye className="h-4 w-4 mr-2" />
                  View Full Document
                </Button>
              </div>
            </div>
          </div>

          {/* Blockchain Verification */}
          <div className="card-dashboard p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Blockchain Verification</h2>
                <p className="text-sm text-muted-foreground">Tamper-proof document integrity</p>
              </div>
            </div>

            {record.verified ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-success/10 border border-success/20">
                  <div className="flex items-center gap-2 text-success mb-2">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-semibold">Verified on Blockchain</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This document's integrity is cryptographically verified and cannot be altered.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Document Hash</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-primary">{truncateHash(record.blockchainHash, 10, 8)}</code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => copyToClipboard(record.blockchainHash)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Transaction ID</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs">{truncateHash(record.transactionId, 8, 6)}</code>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Block Number</span>
                    <span className="text-sm font-mono">{record.blockNumber.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Network</span>
                    <span className="text-sm">{record.network}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Anchored At</span>
                    <span className="text-sm">{formatDateTime(record.anchoredAt)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-muted border border-border">
                <p className="text-muted-foreground">This document is not verified on blockchain.</p>
                <Button className="mt-4">Verify Now</Button>
              </div>
            )}
          </div>

          {/* Access History */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4">Access History</h2>
            <div className="space-y-4">
              {record.accessHistory.map((event, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="font-medium">{event.event}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{formatDateTime(event.timestamp)}</span>
                      <span>•</span>
                      <span>{event.by}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Details */}
        <div className="space-y-6">
          {/* Document Info */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4">Document Information</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Provider</p>
                  <p className="font-medium">{record.provider}</p>
                  <p className="text-xs text-muted-foreground">{record.providerAddress}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Document Date</p>
                  <p className="font-medium">{formatDate(record.date)}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Uploaded</p>
                  <p className="font-medium">{formatDateTime(record.uploadedAt)}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">File Details</p>
                  <p className="font-medium">{record.fileType} • {record.fileSize}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-2">Description</h2>
            <p className="text-muted-foreground">{record.description}</p>
          </div>

          {/* Tags */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-3">Tags</h2>
            <div className="flex flex-wrap gap-2">
              {record.tags.map((tag) => (
                <Badge key={tag} variant="secondary">#{tag}</Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
