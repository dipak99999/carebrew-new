import { useState } from 'react'
import {
  Search,
  Filter,
  Download,
  CreditCard,
  Building2,
  Banknote,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'
import { useInvoices } from '@/hooks/useBilling'

const methodConfig = {
  credit_card: { label: 'Credit Card', icon: CreditCard, className: 'bg-primary/15 text-primary' },
  wire_transfer: { label: 'Wire Transfer', icon: Banknote, className: 'bg-info/15 text-info' },
  insurance: { label: 'Insurance', icon: Building2, className: 'bg-warning/15 text-warning' },
}

const statusConfig = {
  paid: { label: 'Paid', className: 'bg-success/15 text-success', icon: CheckCircle },
  partial: { label: 'Partial', className: 'bg-info/15 text-info', icon: Clock },
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  overdue: { label: 'Overdue', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

export default function PaymentTracking() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')

  // Fetch invoices from API
  const { data: invoicesData, isLoading } = useInvoices({
    status: statusFilter !== 'all' ? statusFilter : undefined,
  })

  const invoices = (() => { const d = invoicesData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  // Transform invoices to payment-like structure
  const payments = invoices.map(invoice => ({
    id: invoice.id,
    invoice: invoice.invoiceNumber,
    patient: { id: invoice.patientId, name: invoice.patientId },
    amount: invoice.paidAmount,
    method: invoice.paymentMethod || 'N/A',
    status: invoice.status,
    reference: invoice.paymentReference || 'N/A',
    date: invoice.paidDate || invoice.invoiceDate,
    processedBy: 'System',
  }))

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.invoice.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter
    const matchesMethod = methodFilter === 'all' || payment.method === methodFilter
    return matchesSearch && matchesStatus && matchesMethod
  })

  const totalReceived = invoices
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.paidAmount, 0)
  const pendingAmount = invoices
    .filter((p) => p.status === 'pending' || p.status === 'partial')
    .reduce((sum, p) => sum + p.balanceDue, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payment Tracking</h1>
          <p className="text-muted-foreground">Monitor and manage incoming payments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <CreditCard className="h-4 w-4 mr-2" />
            Record Payment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Received</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : formatCurrency(totalReceived)}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : formatCurrency(pendingAmount)}</p>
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
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : formatCurrency(totalReceived)}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : invoices.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <CreditCard className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(methodConfig).map(([key, config]) => {
          const Icon = config.icon
          const total = invoices
            .filter((p) => p.paymentMethod === key && p.status === 'paid')
            .reduce((sum, p) => sum + p.paidAmount, 0)
          const count = invoices.filter((p) => p.paymentMethod === key).length

          return (
            <Card key={key}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className={cn('p-3 rounded-xl', config.className.replace('text-', 'bg-').replace('/15', '/10'))}>
                    <Icon className={cn('h-6 w-6', config.className.split(' ')[1])} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{config.label}</p>
                    <p className="text-2xl font-bold">{isLoading ? '-' : formatCurrency(total)}</p>
                    <p className="text-sm text-muted-foreground">{isLoading ? '-' : count} transactions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, payment ID, or invoice..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="credit_card">Credit Card</SelectItem>
                <SelectItem value="wire_transfer">Wire Transfer</SelectItem>
                <SelectItem value="insurance">Insurance</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CreditCard className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No payments found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery || statusFilter !== 'all' || methodFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Payments will appear here once recorded'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => {
                  const methodCfg = methodConfig[payment.method as keyof typeof methodConfig]
                  const statusCfg = statusConfig[payment.status as keyof typeof statusConfig]
                  const MethodIcon = methodCfg?.icon || CreditCard
                  const StatusIcon = statusCfg?.icon || Clock

                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-sm">{payment.id.substring(0, 8)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {payment.patient.id.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span>{payment.patient.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{payment.invoice}</TableCell>
                      <TableCell className="font-semibold">{formatCurrency(payment.amount)}</TableCell>
                      <TableCell>
                        {methodCfg ? (
                          <Badge className={cn('gap-1', methodCfg.className)}>
                            <MethodIcon className="h-3 w-3" />
                            {methodCfg.label}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">{payment.method}</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {payment.reference}
                      </TableCell>
                      <TableCell>
                        {statusCfg ? (
                          <Badge className={cn('gap-1', statusCfg.className)}>
                            <StatusIcon className="h-3 w-3" />
                            {statusCfg.label}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">{payment.status}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(payment.date)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
