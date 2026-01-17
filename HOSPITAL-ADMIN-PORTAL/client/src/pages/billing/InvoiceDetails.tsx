import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  Send,
  Edit,
  Printer,
  DollarSign,
  Calendar,
  User,
  CreditCard,
  CheckCircle,
  Clock,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'

// Mock invoice data
const mockInvoice = {
  id: 'INV-001',
  patient: {
    id: 'PAT-001',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 555-123-4567',
    address: '123 Main St, New York, NY 10001',
  },
  treatment: 'Cardiac Bypass Surgery',
  proposal: 'PROP-001',
  status: 'partial',
  createdAt: '2024-01-15',
  dueDate: '2024-02-15',
  lineItems: [
    { description: 'Cardiac Bypass Surgery', quantity: 1, unitPrice: 40000, total: 40000 },
    { description: 'Hospital Stay (7 days)', quantity: 7, unitPrice: 500, total: 3500 },
    { description: 'Medications', quantity: 1, unitPrice: 1200, total: 1200 },
    { description: 'Lab Tests', quantity: 1, unitPrice: 300, total: 300 },
  ],
  subtotal: 45000,
  discount: 0,
  tax: 0,
  total: 45000,
  paidAmount: 25000,
  balance: 20000,
  payments: [
    { id: 'PAY-001', date: '2024-01-20', amount: 15000, method: 'Wire Transfer', reference: 'WT-12345' },
    { id: 'PAY-002', date: '2024-01-25', amount: 10000, method: 'Credit Card', reference: 'CC-67890' },
  ],
  notes: 'Payment due within 30 days. Please include invoice number in payment reference.',
  history: [
    { date: '2024-01-25', event: 'Payment received', details: '$10,000 via Credit Card', user: 'System' },
    { date: '2024-01-20', event: 'Payment received', details: '$15,000 via Wire Transfer', user: 'System' },
    { date: '2024-01-16', event: 'Invoice sent', details: 'Sent to john.smith@email.com', user: 'Admin User' },
    { date: '2024-01-15', event: 'Invoice created', details: 'Invoice generated from PROP-001', user: 'Admin User' },
  ],
}

const statusConfig = {
  draft: { label: 'Draft', className: 'bg-muted text-muted-foreground' },
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning' },
  partial: { label: 'Partially Paid', className: 'bg-info/15 text-info' },
  paid: { label: 'Paid', className: 'bg-success/15 text-success' },
  overdue: { label: 'Overdue', className: 'bg-destructive/15 text-destructive' },
}

export default function InvoiceDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const percentPaid = (mockInvoice.paidAmount / mockInvoice.total) * 100

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">Invoice {mockInvoice.id}</h1>
            <Badge className={cn(statusConfig[mockInvoice.status as keyof typeof statusConfig].className)}>
              {statusConfig[mockInvoice.status as keyof typeof statusConfig].label}
            </Badge>
          </div>
          <p className="text-muted-foreground">{mockInvoice.treatment}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon">
            <Printer className="h-4 w-4" />
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button>
            <Send className="h-4 w-4 mr-2" />
            Send Reminder
          </Button>
        </div>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-xl font-bold">{formatCurrency(mockInvoice.total)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Amount Paid</p>
                <p className="text-xl font-bold text-success">{formatCurrency(mockInvoice.paidAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Balance Due</p>
                <p className="text-xl font-bold text-warning">{formatCurrency(mockInvoice.balance)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <Calendar className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p className="text-xl font-bold">{formatDate(mockInvoice.dueDate)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Details */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="details" className="space-y-4">
            <TabsList>
              <TabsTrigger value="details">Invoice Details</TabsTrigger>
              <TabsTrigger value="payments">Payments ({mockInvoice.payments.length})</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Line Items</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockInvoice.lineItems.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.description}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                          <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatCurrency(mockInvoice.subtotal)}</span>
                    </div>
                    {mockInvoice.discount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Discount</span>
                        <span className="text-destructive">-{formatCurrency(mockInvoice.discount)}</span>
                      </div>
                    )}
                    {mockInvoice.tax > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tax</span>
                        <span>{formatCurrency(mockInvoice.tax)}</span>
                      </div>
                    )}
                    <Separator className="my-2" />
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span>{formatCurrency(mockInvoice.total)}</span>
                    </div>
                    <div className="flex justify-between text-success">
                      <span>Paid</span>
                      <span>-{formatCurrency(mockInvoice.paidAmount)}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Balance Due</span>
                      <span className="text-warning">{formatCurrency(mockInvoice.balance)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Payment History</CardTitle>
                    <Button>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Record Payment
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Reference</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockInvoice.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{formatDate(payment.date)}</TableCell>
                          <TableCell className="font-semibold text-success">
                            {formatCurrency(payment.amount)}
                          </TableCell>
                          <TableCell>{payment.method}</TableCell>
                          <TableCell className="font-mono text-sm">{payment.reference}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Activity History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    {mockInvoice.history.map((event, index) => (
                      <div key={index} className="flex gap-4 pb-6 last:pb-0">
                        <div className="relative flex flex-col items-center">
                          <div className="h-3 w-3 rounded-full bg-primary"></div>
                          {index < mockInvoice.history.length - 1 && (
                            <div className="absolute top-3 w-px h-full bg-border"></div>
                          )}
                        </div>
                        <div className="flex-1 pb-2">
                          <p className="font-medium">{event.event}</p>
                          <p className="text-sm text-muted-foreground">{event.details}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDate(event.date)} • {event.user}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Payment Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="absolute h-full bg-success rounded-full transition-all"
                    style={{ width: `${percentPaid}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{percentPaid.toFixed(0)}% paid</span>
                  <span className="font-medium">{formatCurrency(mockInvoice.balance)} remaining</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Patient Info */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{getInitials(mockInvoice.patient.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{mockInvoice.patient.name}</p>
                  <p className="text-sm text-muted-foreground">{mockInvoice.patient.id}</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p>{mockInvoice.patient.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p>{mockInvoice.patient.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Address</p>
                  <p>{mockInvoice.patient.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {mockInvoice.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{mockInvoice.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
