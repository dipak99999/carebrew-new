import { useState } from 'react'
import {
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Eye,
  Download,
  Shield,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { cn, formatDate, getInitials } from '@/lib/utils'
import { useCredentials, useVerifyCredential } from '@/hooks/useCompliance'
import { toast } from 'sonner'

const statusConfig = {
  active: { label: 'Active', className: 'bg-success/15 text-success', icon: CheckCircle },
  pending_renewal: { label: 'Pending Renewal', className: 'bg-warning/15 text-warning', icon: Clock },
  expired: { label: 'Expired', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  suspended: { label: 'Suspended', className: 'bg-destructive/15 text-destructive', icon: AlertTriangle },
  revoked: { label: 'Revoked', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

// Helper to check if credential is expiring soon (within 30 days)
const isExpiringSoon = (expiryDate: string) => {
  const expiry = new Date(expiryDate)
  const now = new Date()
  const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return daysUntilExpiry > 0 && daysUntilExpiry <= 30
}

export default function CredentialVerification() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [selectedCredential, setSelectedCredential] = useState<any>(null)
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false)
  const [verificationNotes, setVerificationNotes] = useState('')

  // Fetch credentials from API
  const { data: credentials, isLoading } = useCredentials({ type: 'doctor' })
  const verifyMutation = useVerifyCredential()

  const credentialsList = credentials || []

  // Determine display status (including expiring_soon logic)
  const credentialsWithStatus = credentialsList.map(cred => ({
    ...cred,
    displayStatus: isExpiringSoon(cred.expiryDate) ? 'expiring_soon' : cred.status
  }))

  const filteredCredentials = credentialsWithStatus.filter((cred) => {
    const matchesSearch = cred.doctorId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          cred.name.toLowerCase().includes(searchQuery.toLowerCase())
    if (activeTab === 'all') return matchesSearch
    if (activeTab === 'pending') return matchesSearch && !cred.isVerified
    if (activeTab === 'expiring_soon') return matchesSearch && cred.displayStatus === 'expiring_soon'
    return matchesSearch && cred.status === activeTab
  })

  const counts = {
    all: credentialsList.length,
    pending: credentialsList.filter((c) => !c.isVerified).length,
    expiring_soon: credentialsWithStatus.filter((c) => c.displayStatus === 'expiring_soon').length,
    expired: credentialsList.filter((c) => c.status === 'expired').length,
  }

  const handleVerify = async (credential: any, isVerified: boolean) => {
    setSelectedCredential(credential)
    if (!isVerified) {
      setVerifyDialogOpen(true)
    } else {
      try {
        await verifyMutation.mutateAsync({
          id: credential.id,
          data: { isVerified: true, verificationNotes: 'Verified' }
        })
        toast.success('Credential verified successfully')
      } catch (error) {
        // Error already handled by mutation
      }
    }
  }

  const submitVerification = async () => {
    if (!selectedCredential) return

    try {
      await verifyMutation.mutateAsync({
        id: selectedCredential.id,
        data: { isVerified: true, verificationNotes }
      })
      setVerifyDialogOpen(false)
      setVerificationNotes('')
      setSelectedCredential(null)
    } catch (error) {
      // Error already handled by mutation
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Credential Verification</h1>
          <p className="text-muted-foreground">Manage and verify doctor credentials</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Credentials</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : counts.all}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : counts.pending}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : counts.expiring_soon}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : counts.expired}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Tabs */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by doctor name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
          <TabsTrigger value="expiring_soon">Expiring ({counts.expiring_soon})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({counts.expired})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredCredentials.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Shield className="h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No credentials found</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {searchQuery || activeTab !== 'all'
                      ? 'Try adjusting your search or filters'
                      : 'Credentials will appear here once added'}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Credential Type</TableHead>
                      <TableHead>Issuer</TableHead>
                      <TableHead>Issue Date</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Blockchain</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCredentials.map((cred) => {
                      const status = cred.displayStatus || cred.status
                      const StatusIcon = statusConfig[status as keyof typeof statusConfig]?.icon || CheckCircle
                      const statusLabel = status === 'expiring_soon' ? 'Expiring Soon' : statusConfig[status as keyof typeof statusConfig]?.label
                      const statusClass = status === 'expiring_soon' ? 'bg-warning/15 text-warning' : statusConfig[status as keyof typeof statusConfig]?.className

                      return (
                        <TableRow key={cred.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs">
                                  {cred.doctorId ? cred.doctorId.substring(0, 2).toUpperCase() : 'DR'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{cred.doctorId || 'N/A'}</span>
                            </div>
                          </TableCell>
                          <TableCell>{cred.name}</TableCell>
                          <TableCell className="text-muted-foreground">{cred.issuingAuthority}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatDate(cred.issueDate)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatDate(cred.expiryDate)}
                          </TableCell>
                          <TableCell>
                            <Badge className={cn('gap-1', statusClass)}>
                              <StatusIcon className="h-3 w-3" />
                              {statusLabel}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {cred.blockchainHash ? (
                              <span className="blockchain-badge">
                                <Shield className="h-3 w-3" />
                                {cred.blockchainHash.substring(0, 10)}...
                              </span>
                            ) : (
                              <span className="text-muted-foreground text-sm">Not on chain</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {!cred.isVerified && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8"
                                  onClick={() => handleVerify(cred, true)}
                                  disabled={verifyMutation.isPending}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Verify
                                </Button>
                              )}
                              {cred.documentUrl && (
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Download className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Verify Dialog */}
      <Dialog open={verifyDialogOpen} onOpenChange={setVerifyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify Credential</DialogTitle>
            <DialogDescription>
              Add verification notes for this credential
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Verification Notes</label>
              <Textarea
                placeholder="Enter verification notes..."
                value={verificationNotes}
                onChange={(e) => setVerificationNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVerifyDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitVerification} disabled={verifyMutation.isPending}>
              {verifyMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Verify Credential
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
