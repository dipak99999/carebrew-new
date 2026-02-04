import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { cn, formatDate, truncateHash } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  ArrowLeft,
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

// Keep suggested recipients as static data for now
const suggestedRecipients: Recipient[] = [
  {
    id: '1',
    type: 'doctor',
    name: 'Dr. Rajesh Patel',
    subtitle: 'Apollo Hospital, Chennai',
    avatar: undefined,
  },
  {
    id: '2',
    type: 'hospital',
    name: 'Apollo Hospital',
    subtitle: 'Chennai, India',
    avatar: undefined,
  },
  {
    id: '3',
    type: 'hospital',
    name: 'City General Hospital',
    subtitle: 'Dubai, UAE',
    avatar: undefined,
  },
]

export default function ShareRecords() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preSelectedRecord = searchParams.get('record')

  const [records, setRecords] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)

  const [step, setStep] = useState(1)
  const [selectedRecords, setSelectedRecords] = useState<string[]>(
    preSelectedRecord ? [preSelectedRecord] : []
  )
  const [recipientSearch, setRecipientSearch] = useState('')
  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null)
  const [customEmail, setCustomEmail] = useState('')
  const [accessDuration, setAccessDuration] = useState<AccessDuration>('7d')
  const [customDays, setCustomDays] = useState(14)
  const [notifyOnAccess, setNotifyOnAccess] = useState(true)
  const [allowDownload, setAllowDownload] = useState(false)
  const [allowReshare, setAllowReshare] = useState(false)

  useEffect(() => {
    loadRecords()
  }, [])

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
      console.error('Failed to load records:', error)
      toast.error('Failed to load records')
      setLoading(false)
    }
  }

  const toggleRecord = (id: string) => {
    setSelectedRecords(prev =>
      prev.includes(id)
        ? prev.filter(r => r !== id)
        : [...prev, id]
    )
  }

  const getExpirationDate = () => {
    const now = new Date()
    switch (accessDuration) {
      case '24h':
        now.setHours(now.getHours() + 24)
        break
      case '7d':
        now.setDate(now.getDate() + 7)
        break
      case '30d':
        now.setDate(now.getDate() + 30)
        break
      case 'custom':
        now.setDate(now.getDate() + customDays)
        break
    }
    return now.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const handleShare = async () => {
    try {
      // Calculate expiration date
      const expiresAt = new Date()
      switch (accessDuration) {
        case '24h':
          expiresAt.setHours(expiresAt.getHours() + 24)
          break
        case '7d':
          expiresAt.setDate(expiresAt.getDate() + 7)
          break
        case '30d':
          expiresAt.setDate(expiresAt.getDate() + 30)
          break
        case 'custom':
          expiresAt.setDate(expiresAt.getDate() + customDays)
          break
      }

      // Share each selected record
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
      navigate('/health-wallet')
    } catch (error: any) {
      console.error('Failed to share records:', error)
      toast.error(error.response?.data?.message || 'Failed to share records')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/health-wallet">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Share Records</h1>
          <p className="text-muted-foreground">
            Securely share medical records with time-bound access
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm',
                step >= s
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {step > s ? <CheckCircle className="h-4 w-4" /> : s}
            </div>
            <span className={cn('text-sm hidden sm:inline', step >= s ? 'text-foreground' : 'text-muted-foreground')}>
              {s === 1 ? 'Select Records' : s === 2 ? 'Choose Recipient' : 'Set Access'}
            </span>
            {s < 3 && <div className="w-8 h-0.5 bg-border hidden sm:block" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Records */}
      {step === 1 && (
        <div className="card-dashboard p-6 space-y-4">
          <h2 className="text-lg font-semibold">Select Records to Share</h2>
          <div className="space-y-2">
            {records.map((record) => (
              <label
                key={record.id}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors',
                  selectedRecords.includes(record.id)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
              >
                <input
                  type="checkbox"
                  checked={selectedRecords.includes(record.id)}
                  onChange={() => toggleRecord(record.id)}
                  className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{record.name}</span>
                    {record.verified && (
                      <Badge variant="verified" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">{formatDate(record.date)}</span>
                </div>
              </label>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Selected: {selectedRecords.length} record{selectedRecords.length !== 1 ? 's' : ''}
          </p>
          <Button
            onClick={() => setStep(2)}
            disabled={selectedRecords.length === 0}
            className="w-full"
          >
            Continue
          </Button>
        </div>
      )}

      {/* Step 2: Choose Recipient */}
      {step === 2 && (
        <div className="card-dashboard p-6 space-y-4">
          <h2 className="text-lg font-semibold">Choose Recipient</h2>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search doctor, hospital, or enter email..."
              value={recipientSearch}
              onChange={(e) => setRecipientSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="space-y-2">
            {suggestedRecipients.map((recipient) => (
              <button
                key={recipient.id}
                onClick={() => setSelectedRecipient(recipient)}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-xl border w-full text-left transition-colors',
                  selectedRecipient?.id === recipient.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
              >
                <Avatar>
                  <AvatarImage src={recipient.avatar} />
                  <AvatarFallback>
                    {recipient.type === 'doctor' ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{recipient.name}</p>
                  <p className="text-sm text-muted-foreground">{recipient.subtitle}</p>
                </div>
                {selectedRecipient?.id === recipient.id && (
                  <CheckCircle className="h-5 w-5 text-primary" />
                )}
              </button>
            ))}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or enter email</span>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Enter email address"
                value={customEmail}
                onChange={(e) => {
                  setCustomEmail(e.target.value)
                  setSelectedRecipient(null)
                }}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
              Back
            </Button>
            <Button
              onClick={() => setStep(3)}
              disabled={!selectedRecipient && !customEmail}
              className="flex-1"
            >
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Set Access Duration */}
      {step === 3 && (
        <div className="card-dashboard p-6 space-y-6">
          <h2 className="text-lg font-semibold">Set Access Duration</h2>

          <div className="grid grid-cols-4 gap-2">
            {(['24h', '7d', '30d', 'custom'] as AccessDuration[]).map((duration) => (
              <button
                key={duration}
                onClick={() => setAccessDuration(duration)}
                className={cn(
                  'px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                  accessDuration === duration
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                )}
              >
                {duration === '24h' ? '24 hours' :
                 duration === '7d' ? '7 days' :
                 duration === '30d' ? '30 days' : 'Custom'}
              </button>
            ))}
          </div>

          {accessDuration === 'custom' && (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={customDays}
                onChange={(e) => setCustomDays(parseInt(e.target.value) || 1)}
                min={1}
                max={365}
                className="w-24"
              />
              <span className="text-muted-foreground">days</span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-muted/50">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Access expires:</span>
              <span className="font-medium">{getExpirationDate()}</span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyOnAccess}
                onChange={(e) => setNotifyOnAccess(e.target.checked)}
                className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
              />
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span>Notify me when records are accessed</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
                className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
              />
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-muted-foreground" />
                <span>Allow recipient to download</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowReshare}
                onChange={(e) => setAllowReshare(e.target.checked)}
                className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
              />
              <div className="flex items-center gap-2">
                <Share2 className="h-4 w-4 text-muted-foreground" />
                <span>Allow recipient to share with others</span>
              </div>
            </label>
          </div>

          {/* Summary */}
          <div className="p-4 rounded-xl border border-primary/20 bg-primary/5">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Sharing Summary
            </h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Records:</span>{' '}
                <span className="font-medium">{selectedRecords.length} selected</span>
              </p>
              <p>
                <span className="text-muted-foreground">Recipient:</span>{' '}
                <span className="font-medium">
                  {selectedRecipient?.name || customEmail}
                </span>
              </p>
              <p>
                <span className="text-muted-foreground">Access:</span>{' '}
                <span className="font-medium">
                  {accessDuration === '24h' ? '24 hours' :
                   accessDuration === '7d' ? '7 days' :
                   accessDuration === '30d' ? '30 days' : `${customDays} days`}
                </span>
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
              Back
            </Button>
            <Button onClick={handleShare} className="flex-1 gap-2">
              <LinkIcon className="h-4 w-4" />
              Share Records
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
