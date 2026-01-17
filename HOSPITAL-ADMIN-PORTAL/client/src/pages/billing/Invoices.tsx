import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  Send,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'

// Mock invoices data
const mockInvoices = [
  {
    id: 'INV-001',
    patient: { id: 'PAT-001', name: 'John Smith' },
    treatment: 'Cardiac Bypass Surgery',
    amount: 45000,
    paidAmount: 45000,
    status: 'paid',
    dueDate: '2024-02-15',
    createdAt: '2024-01-15',
    paymentMethod: 'Wire Transfer',
  },
  {
    id: 'INV-002',
    patient: { id: 'PAT-002', name: 'Maria Garcia' },
    treatment: 'Total Knee Replacement',
    amount: 28000,
    paidAmount: 14000,
    status: 'partial',
    dueDate: '2024-02-20',
    createdAt: '2024-01-18',
    paymentMethod: null,
  },
  {
    id: 'INV-003',
    patient: { id: 'PAT-003', name: 'Ahmed Hassan' },
    treatment: 'Hip Replacement',
    amount: 32000,
    paidAmount: 0,
    status: 'pending',
    dueDate: '2024-02-25',
    createdAt: '2024-01-20',
    paymentMethod: null,
  },
  {
    id: 'INV-004',
    patient: { id: 'PAT-004', name: 'Sophie Mueller' },
    treatment: 'Spinal Fusion',
    amount: 55000,
    paidAmount: 0,
    status: 'overdue',
    dueDate: '2024-01-10',
    createdAt: '2024-01-01',
    paymentMethod: null,
  },
  {
    id: 'INV-005',
    patient: { id: 'PAT-005', name: 'Raj Patel' },
    treatment: 'Cardiac Stenting',
    amount: 18000,
    paidAmount: 0,
    status: 'draft',
    dueDate: '2024-03-01',
    createdAt: '2024-01-22',
    paymentMethod: null,
  },
]

const statusConfig = {
  draft: { label: 'Draft', className: 'bg-muted text-muted-foreground', icon: FileText },
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  partial: { label: 'Partial', className: 'bg-info/15 text-info', icon: DollarSign },
  paid: { label: 'Paid', className: 'bg-success/15 text-success', icon: CheckCircle },
  overdue: { label: 'Overdue', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

export default function Invoices() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredInvoices = mockInvoices.filter((invoice) => {
    const matchesSearch =
      invoice.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.treatment.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalAmount = mockInvoices.reduce((sum, i) => sum + i.amount, 0)
  const paidAmount = mockInvoices.reduce((sum, i) => sum + i.paidAmount, 0)
  const pendingAmount = totalAmount - paidAmount

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">Manage patient billing and invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => navigate('/billing/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Invoiced</p>
                <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Amount Received</p>
                <p className="text-2xl font-bold">{formatCurrency(paidAmount)}</p>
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
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(
                    mockInvoices
                      .filter((i) => i.status === 'overdue')
                      .reduce((sum, i) => sum + i.amount - i.paidAmount, 0)
                  )}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, invoice ID, or treatment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((invoice) => {
                const StatusIcon = statusConfig[invoice.status as keyof typeof statusConfig].icon
                return (
                  <TableRow
                    key={invoice.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate(`/billing/${invoice.id}`)}
                  >
                    <TableCell className="font-medium">{invoice.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(invoice.patient.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{invoice.patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{invoice.treatment}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(invoice.amount)}</TableCell>
                    <TableCell>
                      <span className={invoice.paidAmount > 0 ? 'text-success' : 'text-muted-foreground'}>
                        {formatCurrency(invoice.paidAmount)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', statusConfig[invoice.status as keyof typeof statusConfig].className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusConfig[invoice.status as keyof typeof statusConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(invoice.dueDate)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/billing/${invoice.id}`)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Send className="h-4 w-4 mr-2" />
                            Send to Patient
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="h-4 w-4 mr-2" />
                            Download PDF
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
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
