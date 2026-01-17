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

// Mock payments data
const mockPayments = [
  {
    id: 'PAY-001',
    invoice: 'INV-001',
    patient: { id: 'PAT-001', name: 'John Smith' },
    amount: 15000,
    method: 'wire_transfer',
    status: 'completed',
    reference: 'WT-12345',
    date: '2024-01-20',
    processedBy: 'Auto',
  },
  {
    id: 'PAY-002',
    invoice: 'INV-001',
    patient: { id: 'PAT-001', name: 'John Smith' },
    amount: 10000,
    method: 'credit_card',
    status: 'completed',
    reference: 'CC-67890',
    date: '2024-01-25',
    processedBy: 'Stripe',
  },
  {
    id: 'PAY-003',
    invoice: 'INV-002',
    patient: { id: 'PAT-002', name: 'Maria Garcia' },
    amount: 14000,
    method: 'credit_card',
    status: 'completed',
    reference: 'CC-11111',
    date: '2024-01-22',
    processedBy: 'Stripe',
  },
  {
    id: 'PAY-004',
    invoice: 'INV-003',
    patient: { id: 'PAT-003', name: 'Ahmed Hassan' },
    amount: 32000,
    method: 'wire_transfer',
    status: 'pending',
    reference: 'WT-22222',
    date: '2024-01-24',
    processedBy: 'Manual',
  },
  {
    id: 'PAY-005',
    invoice: 'INV-004',
    patient: { id: 'PAT-004', name: 'Sophie Mueller' },
    amount: 55000,
    method: 'insurance',
    status: 'failed',
    reference: 'INS-33333',
    date: '2024-01-15',
    processedBy: 'Insurance Portal',
  },
]

const methodConfig = {
  credit_card: { label: 'Credit Card', icon: CreditCard, className: 'bg-primary/15 text-primary' },
  wire_transfer: { label: 'Wire Transfer', icon: Banknote, className: 'bg-info/15 text-info' },
  insurance: { label: 'Insurance', icon: Building2, className: 'bg-warning/15 text-warning' },
}

const statusConfig = {
  completed: { label: 'Completed', className: 'bg-success/15 text-success', icon: CheckCircle },
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  failed: { label: 'Failed', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

export default function PaymentTracking() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')

  const filteredPayments = mockPayments.filter((payment) => {
    const matchesSearch =
      payment.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.invoice.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter
    const matchesMethod = methodFilter === 'all' || payment.method === methodFilter
    return matchesSearch && matchesStatus && matchesMethod
  })

  const totalReceived = mockPayments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0)
  const pendingAmount = mockPayments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0)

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
                <p className="text-2xl font-bold">{formatCurrency(totalReceived)}</p>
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
                <p className="text-2xl font-bold">{formatCurrency(pendingAmount)}</p>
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
                <p className="text-2xl font-bold">{formatCurrency(totalReceived)}</p>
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
                <p className="text-2xl font-bold">{mockPayments.length}</p>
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
          const total = mockPayments
            .filter((p) => p.method === key && p.status === 'completed')
            .reduce((sum, p) => sum + p.amount, 0)
          const count = mockPayments.filter((p) => p.method === key).length

          return (
            <Card key={key}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className={cn('p-3 rounded-xl', config.className.replace('text-', 'bg-').replace('/15', '/10'))}>
                    <Icon className={cn('h-6 w-6', config.className.split(' ')[1])} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{config.label}</p>
                    <p className="text-2xl font-bold">{formatCurrency(total)}</p>
                    <p className="text-sm text-muted-foreground">{count} transactions</p>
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
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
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
                const MethodIcon = methodCfg.icon
                const StatusIcon = statusCfg.icon

                return (
                  <TableRow key={payment.id}>
                    <TableCell className="font-mono text-sm">{payment.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(payment.patient.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{payment.patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{payment.invoice}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', methodCfg.className)}>
                        <MethodIcon className="h-3 w-3" />
                        {methodCfg.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {payment.reference}
                    </TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', statusCfg.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusCfg.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(payment.date)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
