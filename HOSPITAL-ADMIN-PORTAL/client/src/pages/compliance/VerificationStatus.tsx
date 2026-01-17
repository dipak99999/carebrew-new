import {
  Shield,
  CheckCircle,
  Clock,
  AlertTriangle,
  Link2,
  ExternalLink,
  Copy,
  RefreshCw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { cn, formatDate } from '@/lib/utils'

// Mock blockchain verification data
const verificationData = {
  hospitalId: 'HOSP-CB-001',
  hospitalName: 'CareBrew Medical Center',
  verificationStatus: 'verified',
  lastVerified: '2024-01-20T10:30:00',
  blockchainNetwork: 'Ethereum Mainnet',
  contractAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f8e4D3',
  credentialsOnChain: 5,
  totalCredentials: 6,
  verificationHistory: [
    {
      date: '2024-01-20',
      action: 'Credential Verified',
      credential: 'HIPAA Compliance Certificate',
      txHash: '0x9a8b7c6d...5e4f3g2h',
      status: 'success',
    },
    {
      date: '2024-01-15',
      action: 'Credential Added',
      credential: 'JCI Accreditation',
      txHash: '0x1h2g3f4e...5d6c7b8a',
      status: 'success',
    },
    {
      date: '2024-01-10',
      action: 'Credential Updated',
      credential: 'Hospital Operating License',
      txHash: '0x4e5f6g7h...8i9j0k1l',
      status: 'success',
    },
    {
      date: '2024-01-05',
      action: 'Verification Failed',
      credential: 'Fire Safety Certificate',
      txHash: null,
      status: 'failed',
    },
  ],
  publicProfile: {
    url: 'https://verify.carebrew.com/hospital/HOSP-CB-001',
    qrCode: '/qr/hospital-verification.png',
  },
}

const credentials = [
  { name: 'Hospital Operating License', status: 'verified', hash: '0x7a8b9c...3d4e5f' },
  { name: 'JCI Accreditation', status: 'verified', hash: '0x1a2b3c...7d8e9f' },
  { name: 'ISO 9001:2015 Certification', status: 'verified', hash: '0x4f5g6h...1j2k3l' },
  { name: 'HIPAA Compliance Certificate', status: 'verified', hash: '0x3s2t1u...0v9w8x' },
  { name: 'Medical Waste Disposal Permit', status: 'verified', hash: '0x9m8n7o...6p5q4r' },
  { name: 'Fire Safety Certificate', status: 'pending', hash: null },
]

export default function VerificationStatus() {
  const verificationScore = Math.round(
    (verificationData.credentialsOnChain / verificationData.totalCredentials) * 100
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Verification Status</h1>
          <p className="text-muted-foreground">Blockchain-backed credential verification</p>
        </div>
        <Button>
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync with Blockchain
        </Button>
      </div>

      {/* Verification Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{verificationData.hospitalName}</CardTitle>
                <CardDescription>Hospital ID: {verificationData.hospitalId}</CardDescription>
              </div>
              <Badge className="bg-success/15 text-success gap-1 text-base py-1.5 px-3">
                <CheckCircle className="h-4 w-4" />
                Verified
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-3xl font-bold text-primary">{verificationData.credentialsOnChain}</p>
                <p className="text-sm text-muted-foreground">On-Chain</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-3xl font-bold">{verificationData.totalCredentials}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-3xl font-bold text-success">{verificationScore}%</p>
                <p className="text-sm text-muted-foreground">Verified</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-3xl font-bold">{verificationData.verificationHistory.length}</p>
                <p className="text-sm text-muted-foreground">Transactions</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Verification Progress</span>
                <span className="text-sm text-muted-foreground">
                  {verificationData.credentialsOnChain} of {verificationData.totalCredentials} credentials verified
                </span>
              </div>
              <Progress value={verificationScore} className="h-3" />
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Blockchain Network</p>
                <p className="font-medium">{verificationData.blockchainNetwork}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Verified</p>
                <p className="font-medium">{formatDate(verificationData.lastVerified)}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-muted-foreground">Smart Contract Address</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm bg-muted px-2 py-1 rounded">
                    {verificationData.contractAddress}
                  </code>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Public Verification
            </CardTitle>
            <CardDescription>Share your verification status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Shield className="h-16 w-16 mx-auto text-primary mb-2" />
                <p className="text-sm text-muted-foreground">QR Code</p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Verification URL</p>
              <div className="flex gap-2">
                <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                  {verificationData.publicProfile.url}
                </code>
                <Button variant="outline" size="icon" className="h-8 w-8">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Button className="w-full">
              <ExternalLink className="h-4 w-4 mr-2" />
              View Public Profile
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Credentials List */}
      <Card>
        <CardHeader>
          <CardTitle>Credential Verification Status</CardTitle>
          <CardDescription>Individual credential blockchain status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {credentials.map((cred, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'p-2 rounded-lg',
                    cred.status === 'verified' ? 'bg-success/10' : 'bg-warning/10'
                  )}>
                    {cred.status === 'verified' ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <Clock className="h-5 w-5 text-warning" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{cred.name}</p>
                    {cred.hash && (
                      <p className="text-xs text-muted-foreground font-mono">{cred.hash}</p>
                    )}
                  </div>
                </div>
                <Badge
                  className={
                    cred.status === 'verified'
                      ? 'bg-success/15 text-success'
                      : 'bg-warning/15 text-warning'
                  }
                >
                  {cred.status === 'verified' ? 'On-Chain' : 'Pending'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Verification History */}
      <Card>
        <CardHeader>
          <CardTitle>Verification History</CardTitle>
          <CardDescription>Recent blockchain transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {verificationData.verificationHistory.map((event, index) => (
              <div key={index} className="flex gap-4 pb-6 last:pb-0">
                <div className="relative flex flex-col items-center">
                  <div className={cn(
                    'h-3 w-3 rounded-full',
                    event.status === 'success' ? 'bg-success' : 'bg-destructive'
                  )}></div>
                  {index < verificationData.verificationHistory.length - 1 && (
                    <div className="absolute top-3 w-px h-full bg-border"></div>
                  )}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{event.action}</p>
                    <span className="text-sm text-muted-foreground">{formatDate(event.date)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.credential}</p>
                  {event.txHash && (
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-xs bg-muted px-2 py-0.5 rounded">{event.txHash}</code>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
