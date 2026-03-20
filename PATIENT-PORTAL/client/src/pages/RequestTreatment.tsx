import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ArrowLeft, CheckCircle, Calendar, FileText, CreditCard, Send, Building2, User, MapPin } from 'lucide-react'
import { findCareService, Provider } from '@/services/find-care.service'
import { healthWalletService } from '@/services/health-wallet.service'
import { toast } from 'sonner'

export default function RequestTreatment() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const providerId = searchParams.get('provider')

  const [provider, setProvider] = useState<Provider | null>(null)
  const [providerLoading, setProviderLoading] = useState(true)
  const [medicalSummary, setMedicalSummary] = useState('')
  const [selectedRecords, setSelectedRecords] = useState<string[]>([])
  const [preferredDate, setPreferredDate] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'self' | 'insurance' | 'loan'>('insurance')
  const [consent, setConsent] = useState(false)
  const [records, setRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [providerId])

  const loadData = async () => {
    try {
      setLoading(true)
      setProviderLoading(true)

      // Load provider details and records in parallel
      const [providerData, recordsData] = await Promise.all([
        providerId ? findCareService.getProvider(providerId) : null,
        healthWalletService.getRecords().catch(() => []),
      ])

      if (providerData && !providerData.error) {
        setProvider(providerData)
      }
      setRecords(recordsData || [])
    } catch (error: any) {
      console.error('Failed to load data:', error)
      toast.error('Failed to load provider details')
    } finally {
      setLoading(false)
      setProviderLoading(false)
    }
  }

  const handleSubmit = async () => {
    try {
      if (!medicalSummary.trim()) {
        toast.error('Please describe your condition and symptoms')
        return
      }
      if (!consent) {
        toast.error('Please accept the consent to continue')
        return
      }
      if (!providerId) {
        toast.error('No provider selected')
        return
      }

      setSubmitting(true)

      await findCareService.requestTreatment({
        providerId: providerId,
        procedure: provider?.specialty || 'General Consultation',
        medicalSummary,
        attachedRecordIds: selectedRecords,
        preferredDate,
        paymentMethod,
      })

      toast.success('Treatment request submitted successfully!')
      navigate('/treatments')
    } catch (error: any) {
      console.error('Failed to submit treatment request:', error)
      const message = error?.response?.data?.message || 'Failed to submit treatment request'
      toast.error(Array.isArray(message) ? message.join(', ') : message)
    } finally {
      setSubmitting(false)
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
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/find-care">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Request Treatment</h1>
          <p className="text-muted-foreground">Submit your treatment inquiry</p>
        </div>
      </div>

      {/* Provider Info */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">Provider</h2>
        {providerLoading ? (
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
              <div className="h-3 w-48 bg-muted rounded animate-pulse" />
            </div>
          </div>
        ) : provider ? (
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={provider.avatar} />
              <AvatarFallback>
                {provider.type === 'hospital' ? (
                  <Building2 className="h-6 w-6" />
                ) : (
                  <User className="h-6 w-6" />
                )}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg">{provider.name}</h3>
                {provider.verified && (
                  <CheckCircle className="h-4 w-4 text-primary" />
                )}
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={provider.type === 'hospital' ? 'secondary' : 'outline'} className="gap-1">
                  {provider.type === 'hospital' ? (
                    <>
                      <Building2 className="h-3 w-3" />
                      Hospital
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3" />
                      Doctor
                    </>
                  )}
                </Badge>
                {provider.specialty && (
                  <span className="text-sm text-muted-foreground">{provider.specialty}</span>
                )}
              </div>
              {(provider.city || provider.country) && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {[provider.city, provider.country].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">Provider not found</p>
        )}
      </div>

      {/* Medical Summary */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">Medical Summary</h2>
        <textarea
          placeholder="Describe your condition and symptoms..."
          value={medicalSummary}
          onChange={(e) => setMedicalSummary(e.target.value)}
          className="w-full min-h-[150px] p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Attach Records */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Attach Records
        </h2>
        {records.length > 0 ? (
          <div className="space-y-2">
            {records.map((record) => (
              <label
                key={record.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                  selectedRecords.includes(record.id)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
              >
                <input
                  type="checkbox"
                  checked={selectedRecords.includes(record.id)}
                  onChange={() =>
                    setSelectedRecords((prev) =>
                      prev.includes(record.id)
                        ? prev.filter((id) => id !== record.id)
                        : [...prev, record.id]
                    )
                  }
                  className="h-4 w-4 rounded border-border text-primary"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{record.name}</span>
                    {record.verified && (
                      <Badge variant="verified" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">{formatDate(record.date)}</span>
                </div>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No medical records available. You can continue without attaching records.</p>
        )}
      </div>

      {/* Preferred Dates */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Preferred Dates
        </h2>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="datePreference"
              checked={!preferredDate}
              onChange={() => setPreferredDate('')}
              className="h-4 w-4 border-border text-primary"
            />
            Earliest Available
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="datePreference"
              checked={!!preferredDate}
              onChange={() => setPreferredDate(new Date().toISOString().split('T')[0])}
              className="h-4 w-4 border-border text-primary"
            />
            Specific Date Range
          </label>
        </div>
        {preferredDate && (
          <Input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className="mt-4 w-48" />
        )}
      </div>

      {/* Payment Method */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Payment Method
        </h2>
        <div className="flex gap-4">
          {(['self', 'insurance', 'loan'] as const).map((method) => (
            <button
              key={method}
              onClick={() => setPaymentMethod(method)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium transition-colors',
                paymentMethod === method
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80'
              )}
            >
              {method === 'self' ? 'Self-Pay' : method === 'insurance' ? 'Insurance' : 'Medical Loan'}
            </button>
          ))}
        </div>
      </div>

      {/* Consent */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="h-5 w-5 mt-0.5 rounded border-border text-primary"
        />
        <span className="text-sm text-muted-foreground">
          I consent to share selected records with this provider for treatment evaluation purposes.
        </span>
      </label>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="outline" asChild className="flex-1">
          <Link to="/find-care">Cancel</Link>
        </Button>
        <Button onClick={handleSubmit} disabled={!consent || submitting || !provider} className="flex-1 gap-2">
          {submitting ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {submitting ? 'Submitting...' : 'Submit Request'}
        </Button>
      </div>
    </div>
  )
}
