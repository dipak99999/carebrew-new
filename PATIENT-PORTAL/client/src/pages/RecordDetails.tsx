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

// Mock record data
const mockRecord = {
  id: '1',
  name: 'Complete Blood Count (CBC)',
  category: 'lab',
  provider: 'Apollo Diagnostics',
  providerAddress: 'Chennai, India',
  date: '2024-01-15',
  uploadedAt: '2024-01-15T10:30:00',
  verified: true,
  blockchainHash: '0x8f2a3b1c9d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c',
  transactionId: '0x1234567890abcdef1234567890abcdef1234567890abcdef',
  blockNumber: 18234567,
  network: 'Ethereum Mainnet',
  anchoredAt: '2024-01-15T10:32:15',
  fileType: 'PDF',
  fileSize: '245 KB',
  description: 'Routine blood work including hemoglobin, WBC, RBC, and platelet counts.',
  tags: ['blood', 'routine', 'checkup'],
  accessHistory: [
    { event: 'Document uploaded', timestamp: '2024-01-15T10:30:00', by: 'You' },
    { event: 'Hash computed', timestamp: '2024-01-15T10:31:00', by: 'System' },
    { event: 'Anchored on blockchain', timestamp: '2024-01-15T10:32:15', by: 'System' },
    { event: 'Viewed by Dr. Rajesh Patel', timestamp: '2024-01-16T14:20:00', by: 'Apollo Hospital' },
  ],
}

export default function RecordDetails() {
  const { id } = useParams()

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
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
              <h1 className="text-2xl font-bold">{mockRecord.name}</h1>
              {mockRecord.verified && (
                <Badge variant="verified" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">{mockRecord.provider}</p>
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

            {mockRecord.verified ? (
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
                      <code className="text-xs text-primary">{truncateHash(mockRecord.blockchainHash, 10, 8)}</code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => copyToClipboard(mockRecord.blockchainHash)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Transaction ID</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs">{truncateHash(mockRecord.transactionId, 8, 6)}</code>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Block Number</span>
                    <span className="text-sm font-mono">{mockRecord.blockNumber.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Network</span>
                    <span className="text-sm">{mockRecord.network}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Anchored At</span>
                    <span className="text-sm">{formatDateTime(mockRecord.anchoredAt)}</span>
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
              {mockRecord.accessHistory.map((event, index) => (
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
                  <p className="font-medium">{mockRecord.provider}</p>
                  <p className="text-xs text-muted-foreground">{mockRecord.providerAddress}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Document Date</p>
                  <p className="font-medium">{formatDate(mockRecord.date)}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Uploaded</p>
                  <p className="font-medium">{formatDateTime(mockRecord.uploadedAt)}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">File Details</p>
                  <p className="font-medium">{mockRecord.fileType} • {mockRecord.fileSize}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-2">Description</h2>
            <p className="text-muted-foreground">{mockRecord.description}</p>
          </div>

          {/* Tags */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-3">Tags</h2>
            <div className="flex flex-wrap gap-2">
              {mockRecord.tags.map((tag) => (
                <Badge key={tag} variant="secondary">#{tag}</Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
