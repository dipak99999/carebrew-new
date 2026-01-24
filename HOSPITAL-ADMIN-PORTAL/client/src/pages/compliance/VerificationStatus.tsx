import { useState } from 'react'
import {
  Shield,
  CheckCircle,
  Clock,
  AlertTriangle,
  Link2,
  ExternalLink,
  Copy,
  RefreshCw,
  Loader2,
  XCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { cn, formatDate } from '@/lib/utils'
import { useCredentials, useComplianceScore } from '@/hooks/useCompliance'
import { toast } from 'sonner'

export default function VerificationStatus() {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Fetch hospital credentials
  const { data: credentials = [], isLoading, error, refetch } = useCredentials({ type: 'hospital' })
  const { data: complianceScoreData } = useComplianceScore()

  const credentialsOnChain = credentials.filter((c) => c.isVerified && c.blockchainHash).length
  const totalCredentials = credentials.length
  const verificationScore = totalCredentials > 0
    ? Math.round((credentialsOnChain / totalCredentials) * 100)
    : 0

  // Mock data for blockchain network (would come from backend in production)
  const verificationData = {
    hospitalId: 'HOSP-CB-001',
    hospitalName: 'CareBrew Medical Center',
    verificationStatus: verificationScore > 80 ? 'verified' : 'partial',
    lastVerified: new Date().toISOString(),
    blockchainNetwork: 'Ethereum Mainnet',
    contractAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f8e4D3',
    publicProfile: {
      url: 'https://verify.carebrew.com/hospital/HOSP-CB-001',
      qrCode: '/qr/hospital-verification.png',
    },
  }

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleRefresh = async () => {
    await refetch()
    toast.success('Verification status updated')
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-destructive">
              <XCircle className="h-12 w-12 mx-auto mb-4" />
              <p>Failed to load verification status. Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Verification Status</h1>
          <p className="text-muted-foreground">Blockchain-backed credential verification</p>
        </div>
        <Button onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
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
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                ) : (
                  <p className="text-3xl font-bold text-primary">{credentialsOnChain}</p>
                )}
                <p className="text-sm text-muted-foreground">On-Chain</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                ) : (
                  <p className="text-3xl font-bold">{totalCredentials}</p>
                )}
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-success" />
                ) : (
                  <p className="text-3xl font-bold text-success">{verificationScore}%</p>
                )}
                <p className="text-sm text-muted-foreground">Verified</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                ) : (
                  <p className="text-3xl font-bold">{credentialsOnChain}</p>
                )}
                <p className="text-sm text-muted-foreground">Transactions</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Verification Progress</span>
                <span className="text-sm text-muted-foreground">
                  {credentialsOnChain} of {totalCredentials} credentials verified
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
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleCopy(verificationData.contractAddress, 'contract')}
                  >
                    <Copy className={cn("h-4 w-4", copiedField === 'contract' && "text-success")} />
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
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleCopy(verificationData.publicProfile.url, 'url')}
                >
                  <Copy className={cn("h-4 w-4", copiedField === 'url' && "text-success")} />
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
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : credentials.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No credentials found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {credentials.map((cred) => (
                <div
                  key={cred.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'p-2 rounded-lg',
                      cred.isVerified && cred.blockchainHash ? 'bg-success/10' : 'bg-warning/10'
                    )}>
                      {cred.isVerified && cred.blockchainHash ? (
                        <CheckCircle className="h-5 w-5 text-success" />
                      ) : (
                        <Clock className="h-5 w-5 text-warning" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{cred.name}</p>
                      {cred.blockchainHash && (
                        <p className="text-xs text-muted-foreground font-mono">
                          {cred.blockchainHash.substring(0, 20)}...
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge
                    className={
                      cred.isVerified && cred.blockchainHash
                        ? 'bg-success/15 text-success'
                        : 'bg-warning/15 text-warning'
                    }
                  >
                    {cred.isVerified && cred.blockchainHash ? 'On-Chain' : 'Pending'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Verification History */}
      <Card>
        <CardHeader>
          <CardTitle>Verification History</CardTitle>
          <CardDescription>Recent blockchain transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : credentials.filter(c => c.isVerified && c.verificationDate).length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No verification history available</p>
            </div>
          ) : (
            <div className="relative">
              {credentials
                .filter(c => c.isVerified && c.verificationDate)
                .sort((a, b) => new Date(b.verificationDate!).getTime() - new Date(a.verificationDate!).getTime())
                .slice(0, 5)
                .map((cred, index, arr) => (
                  <div key={cred.id} className="flex gap-4 pb-6 last:pb-0">
                    <div className="relative flex flex-col items-center">
                      <div className="h-3 w-3 rounded-full bg-success"></div>
                      {index < arr.length - 1 && (
                        <div className="absolute top-3 w-px h-full bg-border"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">Credential Verified</p>
                        <span className="text-sm text-muted-foreground">
                          {formatDate(cred.verificationDate!)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{cred.name}</p>
                      {cred.blockchainHash && (
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-xs bg-muted px-2 py-0.5 rounded">
                            {cred.blockchainHash.substring(0, 20)}...
                          </code>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
