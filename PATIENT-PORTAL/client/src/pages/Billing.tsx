import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Search,
  Download,
  CreditCard,
  DollarSign,
  Receipt,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Building2,
  Calendar,
  ChevronRight,
  Shield,
  TrendingUp,
  Wallet,
  Plus,
  Upload,
  Eye,
  Copy,
  ExternalLink,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Percent,
  FileCheck,
  FileClock,
  FileX,
  Sparkles,
  RefreshCcw,
  Filter,
  Calculator,
  History,
  Banknote,
} from 'lucide-react'
import { billingService } from '@/services/billing.service'
import { toast } from 'sonner'

type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'processing'
type ClaimStatus = 'approved' | 'pending' | 'rejected' | 'under_review'

interface Invoice {
  id: string
  invoiceNumber: string
  hospital: string
  procedure: string
  amount: number
  paidAmount: number
  date: string
  dueDate: string
  status: InvoiceStatus
  blockchainHash?: string
  insuranceCovered?: number
  outOfPocket?: number
  breakdown?: {
    item: string
    amount: number
  }[]
}

interface PaymentMethod {
  id: string
  type: 'card' | 'bank' | 'insurance'
  name: string
  last4?: string
  expiry?: string
  isDefault: boolean
  logo?: string
}

interface InsuranceClaim {
  id: string
  claimNumber: string
  provider: string
  procedure: string
  amount: number
  coveredAmount: number
  submittedDate: string
  processedDate?: string
  status: ClaimStatus
  documents: ClaimDocument[]
  notes?: string
}

interface ClaimDocument {
  id: string
  name: string
  type: string
  uploadedAt: string
  size: string
}

interface CostEstimate {
  id: string
  procedure: string
  hospital: string
  estimatedCost: number
  insuranceCoverage: number
  outOfPocket: number
  validUntil: string
  breakdown: {
    item: string
    amount: number
  }[]
}

interface PaymentHistory {
  id: string
  date: string
  description: string
  amount: number
  method: string
  status: 'completed' | 'pending' | 'failed'
  invoiceId?: string
}

// Mock data
const mockClaims: InsuranceClaim[] = [
  {
    id: '1',
    claimNumber: 'CLM-2024-001',
    provider: 'Blue Cross Insurance',
    procedure: 'Knee Replacement Surgery',
    amount: 25000,
    coveredAmount: 20000,
    submittedDate: '2024-01-10T00:00:00Z',
    processedDate: '2024-01-15T00:00:00Z',
    status: 'approved',
    documents: [
      { id: '1', name: 'Medical Report.pdf', type: 'report', uploadedAt: '2024-01-10T00:00:00Z', size: '2.4 MB' },
      { id: '2', name: 'Invoice.pdf', type: 'invoice', uploadedAt: '2024-01-10T00:00:00Z', size: '1.1 MB' },
    ],
    notes: 'Claim approved. 80% coverage applied.',
  },
  {
    id: '2',
    claimNumber: 'CLM-2024-002',
    provider: 'Blue Cross Insurance',
    procedure: 'Follow-up Consultation',
    amount: 500,
    coveredAmount: 400,
    submittedDate: '2024-01-20T00:00:00Z',
    status: 'pending',
    documents: [
      { id: '3', name: 'Consultation Notes.pdf', type: 'notes', uploadedAt: '2024-01-20T00:00:00Z', size: '0.8 MB' },
    ],
  },
  {
    id: '3',
    claimNumber: 'CLM-2024-003',
    provider: 'Blue Cross Insurance',
    procedure: 'Physical Therapy Sessions',
    amount: 1200,
    coveredAmount: 0,
    submittedDate: '2024-01-05T00:00:00Z',
    processedDate: '2024-01-12T00:00:00Z',
    status: 'rejected',
    documents: [
      { id: '4', name: 'Therapy Records.pdf', type: 'records', uploadedAt: '2024-01-05T00:00:00Z', size: '1.5 MB' },
    ],
    notes: 'Service not covered under current plan.',
  },
]

const mockEstimates: CostEstimate[] = [
  {
    id: '1',
    procedure: 'Hip Replacement Surgery',
    hospital: 'Apollo Hospitals',
    estimatedCost: 35000,
    insuranceCoverage: 28000,
    outOfPocket: 7000,
    validUntil: '2024-03-15T00:00:00Z',
    breakdown: [
      { item: 'Surgery Fee', amount: 20000 },
      { item: 'Hospital Stay (5 days)', amount: 7500 },
      { item: 'Anesthesia', amount: 3000 },
      { item: 'Medical Supplies', amount: 2500 },
      { item: 'Post-op Care', amount: 2000 },
    ],
  },
  {
    id: '2',
    procedure: 'Cardiac Checkup Package',
    hospital: 'Max Healthcare',
    estimatedCost: 2500,
    insuranceCoverage: 2000,
    outOfPocket: 500,
    validUntil: '2024-02-28T00:00:00Z',
    breakdown: [
      { item: 'ECG', amount: 500 },
      { item: 'Echocardiogram', amount: 1200 },
      { item: 'Blood Tests', amount: 400 },
      { item: 'Consultation', amount: 400 },
    ],
  },
]

const mockPaymentHistory: PaymentHistory[] = [
  { id: '1', date: '2024-01-15T00:00:00Z', description: 'Payment for INV-2024-001', amount: 5000, method: 'Credit Card ****4242', status: 'completed', invoiceId: '1' },
  { id: '2', date: '2024-01-10T00:00:00Z', description: 'Insurance Deductible', amount: 1000, method: 'Bank Transfer', status: 'completed' },
  { id: '3', date: '2024-01-05T00:00:00Z', description: 'Payment for INV-2023-089', amount: 2500, method: 'Credit Card ****4242', status: 'completed', invoiceId: '2' },
  { id: '4', date: '2024-01-02T00:00:00Z', description: 'Co-pay for consultation', amount: 50, method: 'Credit Card ****4242', status: 'completed' },
]

const statusConfig = {
  paid: { label: 'Paid', color: 'success', icon: CheckCircle, bgColor: 'bg-emerald-500/10', textColor: 'text-emerald-500' },
  pending: { label: 'Pending', color: 'warning', icon: Clock, bgColor: 'bg-amber-500/10', textColor: 'text-amber-500' },
  overdue: { label: 'Overdue', color: 'destructive', icon: AlertCircle, bgColor: 'bg-red-500/10', textColor: 'text-red-500' },
  processing: { label: 'Processing', color: 'info', icon: Clock, bgColor: 'bg-blue-500/10', textColor: 'text-blue-500' },
}

const claimStatusConfig = {
  approved: { label: 'Approved', icon: FileCheck, bgColor: 'bg-emerald-500/10', textColor: 'text-emerald-500' },
  pending: { label: 'Pending', icon: FileClock, bgColor: 'bg-amber-500/10', textColor: 'text-amber-500' },
  rejected: { label: 'Rejected', icon: FileX, bgColor: 'bg-red-500/10', textColor: 'text-red-500' },
  under_review: { label: 'Under Review', icon: FileClock, bgColor: 'bg-blue-500/10', textColor: 'text-blue-500' },
}

export default function Billing() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all')
  const [mainTab, setMainTab] = useState<'invoices' | 'claims' | 'estimates' | 'history'>('invoices')
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [claims] = useState<InsuranceClaim[]>(mockClaims)
  const [estimates] = useState<CostEstimate[]>(mockEstimates)
  const [paymentHistory] = useState<PaymentHistory[]>(mockPaymentHistory)
  const [statistics, setStatistics] = useState({
    totalSpent: 0,
    totalPending: 0,
    totalOverdue: 0,
    invoiceCount: 0,
  })
  const [loading, setLoading] = useState(true)
  const [selectedEstimate, setSelectedEstimate] = useState<CostEstimate | null>(null)

  useEffect(() => {
    loadBillingData()
  }, [])

  const loadBillingData = async () => {
    try {
      setLoading(true)
      const [invoicesData, methodsData, statsData] = await Promise.all([
        billingService.getInvoices(),
        billingService.getPaymentMethods(),
        billingService.getStatistics(),
      ])
      // Enhance invoices with additional data
      const enhancedInvoices = invoicesData.map((inv: Invoice) => ({
        ...inv,
        insuranceCovered: inv.amount * 0.8,
        outOfPocket: inv.amount * 0.2,
        breakdown: [
          { item: 'Procedure Fee', amount: inv.amount * 0.6 },
          { item: 'Hospital Charges', amount: inv.amount * 0.25 },
          { item: 'Medical Supplies', amount: inv.amount * 0.15 },
        ],
      }))
      setInvoices(enhancedInvoices)
      setPaymentMethods(methodsData)
      setStatistics(statsData)
      setLoading(false)
    } catch (error: unknown) {
      console.error('Failed to load billing data:', error)
      toast.error('Failed to load billing information')
      setLoading(false)
    }
  }

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesSearch =
        invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.procedure.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [invoices, searchQuery, statusFilter])

  const { totalSpent, totalPending, totalOverdue } = statistics

  // Calculate insurance stats
  const totalClaimsAmount = claims.reduce((sum, c) => sum + c.amount, 0)
  const totalCoveredAmount = claims.filter(c => c.status === 'approved').reduce((sum, c) => sum + c.coveredAmount, 0)
  const pendingClaimsCount = claims.filter(c => c.status === 'pending' || c.status === 'under_review').length

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash)
    toast.success('Blockchain hash copied!')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/10 via-primary/5 to-background border border-emerald-500/20 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/20">
                <Wallet className="h-6 w-6 text-emerald-500" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-500 to-primary bg-clip-text text-transparent">
                Billing & Insurance
              </h1>
            </div>
            <p className="text-muted-foreground max-w-md">
              Manage invoices, track insurance claims, get cost estimates, and view your complete payment history with blockchain verification.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2">
              <Calculator className="h-4 w-4" />
              Get Estimate
            </Button>
            <Button className="gap-2 bg-gradient-to-r from-emerald-500 to-primary hover:from-emerald-500/90 hover:to-primary/90">
              <Plus className="h-4 w-4" />
              Make Payment
            </Button>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="relative grid grid-cols-2 md:grid-cols-6 gap-3 mt-6">
          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-emerald-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{formatCurrency(totalSpent)}</p>
                <p className="text-xs text-muted-foreground">Total Spent</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-amber-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{formatCurrency(totalPending)}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-red-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <AlertCircle className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{formatCurrency(totalOverdue)}</p>
                <p className="text-xs text-muted-foreground">Overdue</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-blue-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Shield className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{formatCurrency(totalCoveredAmount)}</p>
                <p className="text-xs text-muted-foreground">Insurance Covered</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-purple-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <FileClock className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{pendingClaimsCount}</p>
                <p className="text-xs text-muted-foreground">Pending Claims</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-primary/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Receipt className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-lg font-bold">{statistics.invoiceCount}</p>
                <p className="text-xs text-muted-foreground">Total Invoices</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as typeof mainTab)}>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="invoices" className="gap-2">
              <Receipt className="h-4 w-4" />
              Invoices
            </TabsTrigger>
            <TabsTrigger value="claims" className="gap-2">
              <Shield className="h-4 w-4" />
              Insurance Claims
              {pendingClaimsCount > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5">{pendingClaimsCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="estimates" className="gap-2">
              <Calculator className="h-4 w-4" />
              Cost Estimates
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              Payment History
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4 mt-6">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'pending', 'paid', 'overdue'] as const).map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                  className="gap-1"
                >
                  {status !== 'all' && (() => {
                    const Icon = statusConfig[status].icon
                    return <Icon className="h-3.5 w-3.5" />
                  })()}
                  {status === 'all' ? 'All' : statusConfig[status].label}
                </Button>
              ))}
            </div>
          </div>

          {/* Invoice List */}
          <div className="card-dashboard divide-y divide-border overflow-hidden">
            {filteredInvoices.length === 0 ? (
              <div className="p-12 text-center">
                <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No invoices found</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? 'Try adjusting your search' : 'No invoices available'}
                </p>
              </div>
            ) : (
              filteredInvoices.map((invoice) => {
                const config = statusConfig[invoice.status]
                const StatusIcon = config.icon
                const paymentProgress = (invoice.paidAmount / invoice.amount) * 100

                return (
                  <div
                    key={invoice.id}
                    className="p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-mono text-sm text-primary font-semibold">
                            {invoice.invoiceNumber}
                          </span>
                          <Badge className={cn("gap-1", config.bgColor, config.textColor, "border-0")}>
                            <StatusIcon className="h-3 w-3" />
                            {config.label}
                          </Badge>
                          {invoice.blockchainHash && (
                            <Badge variant="outline" className="gap-1 text-xs">
                              <Shield className="h-3 w-3 text-primary" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-semibold text-lg">{invoice.procedure}</h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            {invoice.hospital}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {formatDate(invoice.date)}
                          </span>
                          {invoice.status === 'pending' && (
                            <span className="flex items-center gap-1 text-amber-500">
                              <Clock className="h-4 w-4" />
                              Due: {formatDate(invoice.dueDate)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-2xl font-bold">{formatCurrency(invoice.amount)}</p>
                        {invoice.insuranceCovered && (
                          <div className="text-sm space-y-1 mt-1">
                            <p className="text-emerald-500 flex items-center justify-end gap-1">
                              <Shield className="h-3.5 w-3.5" />
                              -{formatCurrency(invoice.insuranceCovered)}
                            </p>
                            <p className="text-muted-foreground">
                              You pay: <span className="font-semibold text-foreground">{formatCurrency(invoice.outOfPocket || 0)}</span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cost Breakdown */}
                    {invoice.breakdown && (
                      <div className="mb-4 p-3 rounded-lg bg-muted/30 border">
                        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                          <PieChart className="h-4 w-4 text-primary" />
                          Cost Breakdown
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {invoice.breakdown.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">{item.item}</span>
                              <span className="font-medium">{formatCurrency(item.amount)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {invoice.status === 'pending' && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Percent className="h-3.5 w-3.5" />
                            Payment Progress
                          </span>
                          <span className="font-medium">
                            {formatCurrency(invoice.paidAmount)} of {formatCurrency(invoice.amount)}
                            <span className="text-muted-foreground ml-1">({Math.round(paymentProgress)}%)</span>
                          </span>
                        </div>
                        <Progress value={paymentProgress} className="h-2" />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {invoice.blockchainHash && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-2 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => handleCopyHash(invoice.blockchainHash!)}
                        >
                          <Shield className="h-3.5 w-3.5 text-primary" />
                          <span className="font-mono truncate max-w-[120px]">{invoice.blockchainHash}</span>
                          <Copy className="h-3 w-3" />
                        </Button>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <Button variant="ghost" size="sm" className="gap-1">
                          <Eye className="h-4 w-4" />
                          View Details
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1">
                          <Download className="h-4 w-4" />
                          Download
                        </Button>
                        {(invoice.status === 'pending' || invoice.status === 'overdue') && (
                          <Button size="sm" className="gap-1 bg-gradient-to-r from-emerald-500 to-primary">
                            <CreditCard className="h-4 w-4" />
                            Pay Now
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Payment Methods Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Payment Methods
              </h2>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Method
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={cn(
                    'card-dashboard p-4 cursor-pointer transition-all hover:shadow-md',
                    method.isDefault && 'border-primary ring-1 ring-primary/20'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-3 rounded-xl",
                      method.type === 'card' && 'bg-blue-500/10',
                      method.type === 'insurance' && 'bg-emerald-500/10',
                      method.type === 'bank' && 'bg-purple-500/10'
                    )}>
                      {method.type === 'card' ? (
                        <CreditCard className="h-6 w-6 text-blue-500" />
                      ) : method.type === 'insurance' ? (
                        <Shield className="h-6 w-6 text-emerald-500" />
                      ) : (
                        <Banknote className="h-6 w-6 text-purple-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">{method.name}</h3>
                        {method.isDefault && (
                          <Badge className="bg-primary/10 text-primary border-0">Default</Badge>
                        )}
                      </div>
                      {method.last4 && (
                        <p className="text-sm text-muted-foreground">
                          •••• {method.last4}
                          {method.expiry && <span className="ml-2">Exp {method.expiry}</span>}
                        </p>
                      )}
                      {method.type === 'insurance' && (
                        <p className="text-sm text-muted-foreground">Insurance Provider</p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Insurance Claims Tab */}
        <TabsContent value="claims" className="space-y-4 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Insurance Claims
            </h2>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Submit New Claim
            </Button>
          </div>

          <div className="card-dashboard divide-y divide-border overflow-hidden">
            {claims.length === 0 ? (
              <div className="p-12 text-center">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No claims found</h3>
                <p className="text-muted-foreground">Submit your first insurance claim</p>
              </div>
            ) : (
              claims.map((claim) => {
                const statusConf = claimStatusConfig[claim.status]
                const StatusIcon = statusConf.icon
                const coveragePercent = claim.status === 'approved' ? (claim.coveredAmount / claim.amount) * 100 : 0

                return (
                  <div key={claim.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-mono text-sm text-primary font-semibold">
                            {claim.claimNumber}
                          </span>
                          <Badge className={cn("gap-1", statusConf.bgColor, statusConf.textColor, "border-0")}>
                            <StatusIcon className="h-3 w-3" />
                            {statusConf.label}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-lg">{claim.procedure}</h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            {claim.provider}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Submitted: {formatDate(claim.submittedDate)}
                          </span>
                          {claim.processedDate && (
                            <span className="flex items-center gap-1">
                              <CheckCircle className="h-4 w-4" />
                              Processed: {formatDate(claim.processedDate)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-2xl font-bold">{formatCurrency(claim.amount)}</p>
                        {claim.status === 'approved' && (
                          <p className="text-sm text-emerald-500 flex items-center justify-end gap-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Covered: {formatCurrency(claim.coveredAmount)}
                          </p>
                        )}
                      </div>
                    </div>

                    {claim.status === 'approved' && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Coverage</span>
                          <span className="font-medium text-emerald-500">{Math.round(coveragePercent)}% covered</span>
                        </div>
                        <Progress value={coveragePercent} className="h-2" />
                      </div>
                    )}

                    {claim.notes && (
                      <div className="mb-4 p-3 rounded-lg bg-muted/30 border">
                        <p className="text-sm">
                          <span className="font-medium">Notes:</span> {claim.notes}
                        </p>
                      </div>
                    )}

                    {/* Documents */}
                    <div className="mb-4">
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Claim Documents ({claim.documents.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {claim.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border text-sm hover:border-primary/30 cursor-pointer transition-colors"
                          >
                            <FileText className="h-4 w-4 text-primary" />
                            <span className="truncate max-w-[150px]">{doc.name}</span>
                            <span className="text-xs text-muted-foreground">{doc.size}</span>
                          </div>
                        ))}
                        <Button variant="outline" size="sm" className="gap-1">
                          <Upload className="h-3.5 w-3.5" />
                          Add Document
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="gap-1">
                        <Eye className="h-4 w-4" />
                        View Details
                      </Button>
                      {claim.status === 'rejected' && (
                        <Button size="sm" className="gap-1">
                          <RefreshCcw className="h-4 w-4" />
                          Appeal
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="gap-1 ml-auto">
                        <Download className="h-4 w-4" />
                        Download All
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </TabsContent>

        {/* Cost Estimates Tab */}
        <TabsContent value="estimates" className="space-y-4 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Cost Estimates
            </h2>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Request Estimate
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {estimates.map((estimate) => {
              const coveragePercent = (estimate.insuranceCoverage / estimate.estimatedCost) * 100

              return (
                <div
                  key={estimate.id}
                  className={cn(
                    'card-dashboard p-5 transition-all hover:shadow-lg cursor-pointer',
                    selectedEstimate?.id === estimate.id && 'border-primary ring-1 ring-primary/20'
                  )}
                  onClick={() => setSelectedEstimate(selectedEstimate?.id === estimate.id ? null : estimate)}
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{estimate.procedure}</h3>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        <Building2 className="h-4 w-4" />
                        {estimate.hospital}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        Valid until: {formatDate(estimate.validUntil)}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{formatCurrency(estimate.estimatedCost)}</p>
                      <p className="text-sm text-muted-foreground">Estimated Total</p>
                    </div>
                  </div>

                  {/* Coverage Summary */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">Total Cost</p>
                      <p className="font-semibold">{formatCurrency(estimate.estimatedCost)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-500/10">
                      <p className="text-xs text-emerald-600">Insurance Covers</p>
                      <p className="font-semibold text-emerald-600">{formatCurrency(estimate.insuranceCoverage)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-amber-500/10">
                      <p className="text-xs text-amber-600">You Pay</p>
                      <p className="font-semibold text-amber-600">{formatCurrency(estimate.outOfPocket)}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Insurance Coverage</span>
                      <span className="font-medium text-emerald-500">{Math.round(coveragePercent)}%</span>
                    </div>
                    <Progress value={coveragePercent} className="h-2" />
                  </div>

                  {/* Breakdown (shown when selected) */}
                  {selectedEstimate?.id === estimate.id && (
                    <div className="pt-4 border-t animate-fade-in">
                      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-primary" />
                        Cost Breakdown
                      </h4>
                      <div className="space-y-2">
                        {estimate.breakdown.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{item.item}</span>
                            <span className="font-medium">{formatCurrency(item.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                    <Button variant="outline" size="sm" className="gap-1 flex-1">
                      <Download className="h-4 w-4" />
                      Download PDF
                    </Button>
                    <Button size="sm" className="gap-1 flex-1 bg-gradient-to-r from-emerald-500 to-primary">
                      <CheckCircle className="h-4 w-4" />
                      Accept Estimate
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>

        {/* Payment History Tab */}
        <TabsContent value="history" className="space-y-4 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Payment History
            </h2>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export All
            </Button>
          </div>

          <div className="card-dashboard overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Description</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Method</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paymentHistory.map((payment) => (
                    <tr key={payment.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{formatDate(payment.date)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium">{payment.description}</p>
                        {payment.invoiceId && (
                          <Link to={`/billing/invoice/${payment.invoiceId}`} className="text-xs text-primary hover:underline flex items-center gap-1">
                            View Invoice <ExternalLink className="h-3 w-3" />
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{payment.method}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={cn(
                          "gap-1",
                          payment.status === 'completed' && 'bg-emerald-500/10 text-emerald-500 border-0',
                          payment.status === 'pending' && 'bg-amber-500/10 text-amber-500 border-0',
                          payment.status === 'failed' && 'bg-red-500/10 text-red-500 border-0'
                        )}>
                          {payment.status === 'completed' && <CheckCircle className="h-3 w-3" />}
                          {payment.status === 'pending' && <Clock className="h-3 w-3" />}
                          {payment.status === 'failed' && <AlertCircle className="h-3 w-3" />}
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={cn(
                          "font-semibold",
                          payment.status === 'failed' ? 'text-red-500' : 'text-foreground'
                        )}>
                          -{formatCurrency(payment.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
