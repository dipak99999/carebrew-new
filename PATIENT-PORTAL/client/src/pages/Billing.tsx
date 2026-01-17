import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Search,
  Filter,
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
} from 'lucide-react'

type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'processing'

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
}

const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    hospital: 'Apollo Hospital, Chennai',
    procedure: 'Cardiac Bypass Surgery',
    amount: 12500,
    paidAmount: 5000,
    date: '2024-01-15',
    dueDate: '2024-02-15',
    status: 'pending',
    blockchainHash: '0x8a7b9c0d...',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    hospital: 'Dental Excellence, Bangkok',
    procedure: 'Dental Implants (2 units)',
    amount: 3200,
    paidAmount: 3200,
    date: '2024-01-10',
    dueDate: '2024-01-25',
    status: 'paid',
    blockchainHash: '0x5c4d2e1f...',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2023-045',
    hospital: 'Fortis Hospital, Mumbai',
    procedure: 'Knee Replacement',
    amount: 8500,
    paidAmount: 8500,
    date: '2023-11-01',
    dueDate: '2023-11-15',
    status: 'paid',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2023-032',
    hospital: 'Max Healthcare, Delhi',
    procedure: 'MRI Scan & Consultation',
    amount: 450,
    paidAmount: 0,
    date: '2023-10-20',
    dueDate: '2023-11-05',
    status: 'overdue',
  },
]

interface PaymentMethod {
  id: string
  type: 'card' | 'bank' | 'insurance'
  name: string
  last4?: string
  expiry?: string
  isDefault: boolean
}

const mockPaymentMethods: PaymentMethod[] = [
  { id: '1', type: 'card', name: 'Visa', last4: '4242', expiry: '12/26', isDefault: true },
  { id: '2', type: 'card', name: 'Mastercard', last4: '8888', expiry: '09/25', isDefault: false },
  { id: '3', type: 'insurance', name: 'BlueCross Shield', isDefault: false },
]

const statusConfig = {
  paid: { label: 'Paid', color: 'success', icon: CheckCircle },
  pending: { label: 'Pending', color: 'warning', icon: Clock },
  overdue: { label: 'Overdue', color: 'destructive', icon: AlertCircle },
  processing: { label: 'Processing', color: 'info', icon: Clock },
}

export default function Billing() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all')

  const filteredInvoices = mockInvoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.procedure.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalSpent = mockInvoices.reduce((sum, i) => sum + i.paidAmount, 0)
  const totalPending = mockInvoices
    .filter((i) => i.status === 'pending' || i.status === 'overdue')
    .reduce((sum, i) => sum + (i.amount - i.paidAmount), 0)
  const totalOverdue = mockInvoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + i.amount, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Billing & Payments</h1>
          <p className="text-muted-foreground">Manage invoices and payment methods</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/billing/insurance">
              <Shield className="h-4 w-4 mr-2" />
              Insurance Claims
            </Link>
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Make Payment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
              <p className="text-sm text-muted-foreground">Total Spent</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(totalPending)}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <AlertCircle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(totalOverdue)}</p>
              <p className="text-sm text-muted-foreground">Overdue</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <Receipt className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockInvoices.length}</p>
              <p className="text-sm text-muted-foreground">Total Invoices</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="invoices">
        <TabsList>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="payment-methods">Payment Methods</TabsTrigger>
        </TabsList>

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
            <div className="flex gap-2">
              {(['all', 'pending', 'paid', 'overdue'] as const).map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'all' ? 'All' : statusConfig[status].label}
                </Button>
              ))}
            </div>
          </div>

          {/* Invoice List */}
          <div className="card-dashboard divide-y divide-border">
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
                    className="p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-primary">
                            {invoice.invoiceNumber}
                          </span>
                          <Badge variant={config.color as any} className="gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {config.label}
                          </Badge>
                        </div>
                        <h3 className="font-semibold">{invoice.procedure}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            {invoice.hospital}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {formatDate(invoice.date)}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{formatCurrency(invoice.amount)}</p>
                        {invoice.status === 'pending' && (
                          <p className="text-sm text-muted-foreground">
                            Due: {formatDate(invoice.dueDate)}
                          </p>
                        )}
                      </div>
                    </div>

                    {invoice.status === 'pending' && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Payment Progress</span>
                          <span className="font-medium">
                            {formatCurrency(invoice.paidAmount)} of {formatCurrency(invoice.amount)}
                          </span>
                        </div>
                        <Progress value={paymentProgress} className="h-2" />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      {invoice.blockchainHash && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Shield className="h-3.5 w-3.5 text-primary" />
                          <span>Blockchain verified: {invoice.blockchainHash}</span>
                        </div>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                        {(invoice.status === 'pending' || invoice.status === 'overdue') && (
                          <Button size="sm">Pay Now</Button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="payment-methods" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockPaymentMethods.map((method) => (
              <div
                key={method.id}
                className={cn(
                  'card-dashboard p-4 cursor-pointer transition-colors',
                  method.isDefault && 'border-primary'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    {method.type === 'card' ? (
                      <CreditCard className="h-6 w-6 text-primary" />
                    ) : method.type === 'insurance' ? (
                      <Shield className="h-6 w-6 text-primary" />
                    ) : (
                      <Wallet className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{method.name}</h3>
                      {method.isDefault && (
                        <Badge variant="secondary">Default</Badge>
                      )}
                    </div>
                    {method.last4 && (
                      <p className="text-sm text-muted-foreground">
                        **** **** **** {method.last4}
                        {method.expiry && ` | Expires ${method.expiry}`}
                      </p>
                    )}
                    {method.type === 'insurance' && (
                      <p className="text-sm text-muted-foreground">Insurance Provider</p>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            ))}

            {/* Add Payment Method */}
            <div className="card-dashboard p-4 border-dashed cursor-pointer hover:border-primary/50 transition-colors">
              <div className="flex items-center justify-center gap-2 h-full min-h-[80px] text-muted-foreground">
                <Plus className="h-5 w-5" />
                <span>Add Payment Method</span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
