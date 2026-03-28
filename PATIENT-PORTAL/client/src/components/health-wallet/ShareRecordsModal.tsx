import { useState, useEffect } from 'react'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Search,
  CheckCircle,
  Link as LinkIcon,
  User,
  Building2,
  Mail,
  Clock,
  Bell,
  Download,
  Share2,
  Shield,
} from 'lucide-react'
import { healthWalletService } from '@/services/health-wallet.service'
import { toast } from 'sonner'

type AccessDuration = '24h' | '7d' | '30d' | 'custom'

interface Record {
  id: string
  name: string
  date: string
  verified: boolean
}

interface Recipient {
  id: string
  type: 'doctor' | 'hospital' | 'email'
  name: string
  subtitle: string
  avatar?: string
}

const suggestedRecipients: Recipient[] = [
  { id: '1', type: 'doctor', name: 'Dr. Rajesh Patel', subtitle: 'Apollo Hospital, Chennai' },
  { id: '2', type: 'hospital', name: 'Apollo Hospital', subtitle: 'Chennai, India' },
  { id: '3', type: 'hospital', name: 'City General Hospital', subtitle: 'Dubai, UAE' },
]

interface ShareRecordsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  preSelectedRecordIds?: string[]
  onSuccess?: () => void
}

export default function ShareRecordsModal({ open, onOpenChange, preSelectedRecordIds = [], onSuccess }: ShareRecordsModalProps) {
  const [records, setRecords] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState(1)
  const [selectedRecords, setSelectedRecords] = useState<string[]>(preSelectedRecordIds)
  const [recipientSearch, setRecipientSearch] = useState('')
  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null)
  const [customEmail, setCustomEmail] = useState('')
  const [accessDuration, setAccessDuration] = useState<AccessDuration>('7d')
  const [customDays, setCustomDays] = useState(14)
  const [notifyOnAccess, setNotifyOnAccess] = useState(true)
  const [allowDownload, setAllowDownload] = useState(false)
  const [allowReshare, setAllowReshare] = useState(false)

  useEffect(() => {
    if (open) {
      setSelectedRecords(preSelectedRecordIds)
      setStep(preSelectedRecordIds.length > 0 ? 2 : 1)
      loadRecords()
    }
  }, [open, preSelectedRecordIds])

  const resetForm = () => {
    setStep(1)
    setSelectedRecords([])
    setRecipientSearch('')
    setSelectedRecipient(null)
    setCustomEmail('')
    setAccessDuration('7d')
    setCustomDays(14)
    setNotifyOnAccess(true)
    setAllowDownload(false)
    setAllowReshare(false)
  }

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) resetForm()
    onOpenChange(isOpen)
  }

  const loadRecords = async () => {
    try {
      setLoading(true)
      const data = await healthWalletService.getRecords()
      setRecords(data.map((r: any) => ({
        id: r.id,
        name: r.name,
        date: r.recordDate,
        verified: r.verificationStatus === 'verified',
      })))
      setLoading(false)
    } catch (error: any) {
      toast.error('Failed to load records')
      setLoading(false)
    }
  }

  const toggleRecord = (id: string) => {
    setSelectedRecords(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id])
  }

  const getExpirationDate = () => {
    const now = new Date()
    switch (accessDuration) {
      case '24h': now.setHours(now.getHours() + 24); break
      case '7d': now.setDate(now.getDate() + 7); break
      case '30d': now.setDate(now.getDate() + 30); break
      case 'custom': now.setDate(now.getDate() + customDays); break
    }
    return now.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  }

  const handleShare = async () => {
    try {
      const expiresAt = new Date()
      switch (accessDuration) {
        case '24h': expiresAt.setHours(expiresAt.getHours() + 24); break
        case '7d': expiresAt.setDate(expiresAt.getDate() + 7); break
        case '30d': expiresAt.setDate(expiresAt.getDate() + 30); break
        case 'custom': expiresAt.setDate(expiresAt.getDate() + customDays); break
      }

      for (const recordId of selectedRecords) {
        await healthWalletService.shareRecord(recordId, {
          grantedToId: selectedRecipient?.id || customEmail,
          grantedToName: selectedRecipient ? selectedRecipient.name : customEmail,
          recipientType: selectedRecipient?.type || 'email',
          expiresAt: expiresAt.toISOString(),
          accessType: allowDownload ? 'download' : 'view',
          purpose: 'Medical record access',
          notes: `Can download: ${allowDownload}, Can reshare: ${allowReshare}, Notify on access: ${notifyOnAccess}`,
        })
      }

      toast.success('Records shared successfully! Blockchain verification in progress...')
      resetForm()
      onOpenChange(false)
      onSuccess?.()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to share records')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-primary" />
            Share Records
          </DialogTitle>
          <DialogDescription>Securely share medical records with time-bound access</DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-3">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center font-medium text-xs',
                step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}>
                {step > s ? <CheckCircle className="h-3.5 w-3.5" /> : s}
              </div>
              <span className={cn('text-xs hidden sm:inline', step >= s ? 'text-foreground' : 'text-muted-foreground')}>
                {s === 1 ? 'Select' : s === 2 ? 'Recipient' : 'Access'}
              </span>
              {s < 3 && <div className="w-6 h-0.5 bg-border" />}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Step 1: Select Records */}
            {step === 1 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Select Records to Share</h3>
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {records.map((record) => (
                    <label
                      key={record.id}
                      className={cn(
                        'flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors',
                        selectedRecords.includes(record.id) ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={selectedRecords.includes(record.id)}
                        onChange={() => toggleRecord(record.id)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium truncate">{record.name}</span>
                          {record.verified && (
                            <Badge variant="verified" className="gap-0.5 text-[10px] px-1.5 py-0">
                              <CheckCircle className="h-2.5 w-2.5" /> Verified
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{formatDate(record.date)}</span>
                      </div>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Selected: {selectedRecords.length} record{selectedRecords.length !== 1 ? 's' : ''}</p>
                <Button onClick={() => setStep(2)} disabled={selectedRecords.length === 0} className="w-full">Continue</Button>
              </div>
            )}

            {/* Step 2: Choose Recipient */}
            {step === 2 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Choose Recipient</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search doctor, hospital..." value={recipientSearch} onChange={(e) => setRecipientSearch(e.target.value)} className="pl-9 h-9 text-sm" />
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {suggestedRecipients.map((recipient) => (
                    <button
                      key={recipient.id}
                      onClick={() => setSelectedRecipient(recipient)}
                      className={cn(
                        'flex items-center gap-2.5 p-3 rounded-lg border w-full text-left transition-colors',
                        selectedRecipient?.id === recipient.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                      )}
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {recipient.type === 'doctor' ? <User className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{recipient.name}</p>
                        <p className="text-xs text-muted-foreground">{recipient.subtitle}</p>
                      </div>
                      {selectedRecipient?.id === recipient.id && <CheckCircle className="h-4 w-4 text-primary" />}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or enter email</span></div>
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input type="email" placeholder="Enter email address" value={customEmail} onChange={(e) => { setCustomEmail(e.target.value); setSelectedRecipient(null) }} className="pl-9 h-9 text-sm" />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
                  <Button onClick={() => setStep(3)} disabled={!selectedRecipient && !customEmail} className="flex-1">Continue</Button>
                </div>
              </div>
            )}

            {/* Step 3: Set Access Duration */}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Set Access Duration</h3>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['24h', '7d', '30d', 'custom'] as AccessDuration[]).map((duration) => (
                    <button
                      key={duration}
                      onClick={() => setAccessDuration(duration)}
                      className={cn(
                        'px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                        accessDuration === duration ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                      )}
                    >
                      {duration === '24h' ? '24 hours' : duration === '7d' ? '7 days' : duration === '30d' ? '30 days' : 'Custom'}
                    </button>
                  ))}
                </div>

                {accessDuration === 'custom' && (
                  <div className="flex items-center gap-2">
                    <Input type="number" value={customDays} onChange={(e) => setCustomDays(parseInt(e.target.value) || 1)} min={1} max={365} className="w-20 h-8 text-sm" />
                    <span className="text-sm text-muted-foreground">days</span>
                  </div>
                )}

                <div className="p-3 rounded-lg bg-muted/50 flex items-center gap-2 text-sm">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Expires: <span className="font-medium">{getExpirationDate()}</span></span>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={notifyOnAccess} onChange={(e) => setNotifyOnAccess(e.target.checked)} className="h-4 w-4 rounded border-border text-primary" />
                    <Bell className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">Notify me when accessed</span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={allowDownload} onChange={(e) => setAllowDownload(e.target.checked)} className="h-4 w-4 rounded border-border text-primary" />
                    <Download className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">Allow download</span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={allowReshare} onChange={(e) => setAllowReshare(e.target.checked)} className="h-4 w-4 rounded border-border text-primary" />
                    <Share2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">Allow reshare</span>
                  </label>
                </div>

                {/* Summary */}
                <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    Sharing Summary
                  </h4>
                  <div className="space-y-1 text-xs">
                    <p><span className="text-muted-foreground">Records:</span> <span className="font-medium">{selectedRecords.length} selected</span></p>
                    <p><span className="text-muted-foreground">Recipient:</span> <span className="font-medium">{selectedRecipient?.name || customEmail}</span></p>
                    <p><span className="text-muted-foreground">Access:</span> <span className="font-medium">{accessDuration === '24h' ? '24 hours' : accessDuration === '7d' ? '7 days' : accessDuration === '30d' ? '30 days' : `${customDays} days`}</span></p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1">Back</Button>
                  <Button onClick={handleShare} className="flex-1 gap-1.5">
                    <LinkIcon className="h-3.5 w-3.5" />
                    Share Records
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
