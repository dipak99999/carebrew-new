import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentsService } from '@/services/payments.service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  CreditCard,
  Search,
  Download,
  Eye,
  Building2,
  User,
  Calendar,
  DollarSign,
  CheckCircle,
  Send,
  Clock,
  Loader2,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

// Fallback data
const fallbackPaymentQueue = [
  {
    id: '1',
    claimId: 'CLM-2024-0891',
    paymentNumber: 'PAY-001',
    recipientName: 'John Smith',
    amount: 8500,
    currency: 'USD',
    status: 'pending' as const,
    method: 'bank_transfer' as const,
    recipientBankName: 'HDFC',
    recipientAccountNumber: '****4521',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export default function PaymentQueue() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPayments, setSelectedPayments] = useState<string[]>([])

  // Fetch payment queue
  const { data: queueResponse, isLoading } = useQuery({
    queryKey: ['payment-queue'],
    queryFn: async () => {
      const response = await paymentsService.getPayments({ status: 'pending' })
      return response
    },
  })

  // Process single payment
  const processPaymentMutation = useMutation({
    mutationFn: (id: string) =>
      paymentsService.processPayment(id, { method: 'bank_transfer' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-queue'] })
      toast.success('Payment processed successfully')
    },
    onError: () => toast.error('Failed to process payment'),
  })

  // Batch process payments
  const batchProcessMutation = useMutation({
    mutationFn: (ids: string[]) => paymentsService.batchProcess(ids),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payment-queue'] })
      toast.success(`Batch processed: ${data.data?.processed || selectedPayments.length} payments`)
      setSelectedPayments([])
    },
    onError: () => toast.error('Batch processing failed'),
  })

  const payments = queueResponse?.data || fallbackPaymentQueue

  const filteredPayments = payments.filter((payment: any) =>
    (payment.claimId || payment.paymentNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (payment.recipientName || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalPending = filteredPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0)

  const toggleSelect = (id: string) => {
    setSelectedPayments(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedPayments.length === filteredPayments.length) {
      setSelectedPayments([])
    } else {
      setSelectedPayments(filteredPayments.map((p: any) => p.id))
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading payment queue...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-primary" />
            Payment Queue
          </h1>
          <p className="text-muted-foreground">
            Approved claims pending payment processing
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button
            disabled={selectedPayments.length === 0 || batchProcessMutation.isPending}
            onClick={() => batchProcessMutation.mutate(selectedPayments)}
          >
            {batchProcessMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            <Send className="h-4 w-4 mr-2" />
            Process Selected ({selectedPayments.length})
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Payments</p>
                <p className="text-2xl font-bold">{filteredPayments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pending Value</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPending)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <CreditCard className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Selected</p>
                <p className="text-2xl font-bold">{selectedPayments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search payment queue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    checked={selectedPayments.length === filteredPayments.length && filteredPayments.length > 0}
                    onChange={selectAll}
                    className="rounded border-border"
                  />
                </TableHead>
                <TableHead>Payment / Claim</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Bank Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment: any) => (
                <TableRow key={payment.id} className={selectedPayments.includes(payment.id) ? 'bg-primary/5' : ''}>
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedPayments.includes(payment.id)}
                      onChange={() => toggleSelect(payment.id)}
                      className="rounded border-border"
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-mono font-medium text-primary">{payment.paymentNumber || payment.claimId}</p>
                      {payment.claimId && payment.paymentNumber && (
                        <p className="text-[10px] text-muted-foreground">{payment.claimId}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm">{payment.recipientName || 'N/A'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-success">
                    {formatCurrency(payment.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {(payment.method || 'bank_transfer').replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm">
                      {payment.recipientBankName ? `${payment.recipientBankName} ${payment.recipientAccountNumber || ''}` : 'N/A'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      payment.status === 'completed' ? 'success' :
                      payment.status === 'processing' ? 'info' :
                      payment.status === 'failed' ? 'destructive' :
                      'warning'
                    }>
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/verification/${payment.claimId || payment.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-success"
                        onClick={() => processPaymentMutation.mutate(payment.id)}
                        disabled={processPaymentMutation.isPending || payment.status !== 'pending'}
                      >
                        {processPaymentMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredPayments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No pending payments found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
