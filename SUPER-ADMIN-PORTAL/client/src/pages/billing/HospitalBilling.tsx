import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Building2,
  Search,
  Download,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Mail,
} from 'lucide-react'

const hospitalBilling = [
  {
    id: '1',
    hospital: 'Apollo Hospital Chennai',
    plan: 'Enterprise',
    amount: '$5,000',
    status: 'Paid',
    dueDate: '2024-03-15',
    lastPayment: '2024-02-15',
  },
  {
    id: '2',
    hospital: 'Bumrungrad International',
    plan: 'Enterprise',
    amount: '$5,000',
    status: 'Paid',
    dueDate: '2024-03-20',
    lastPayment: '2024-02-20',
  },
  {
    id: '3',
    hospital: 'Fortis Healthcare',
    plan: 'Professional',
    amount: '$2,500',
    status: 'Overdue',
    dueDate: '2024-03-01',
    lastPayment: '2024-01-01',
  },
  {
    id: '4',
    hospital: 'Max Healthcare',
    plan: 'Professional',
    amount: '$2,500',
    status: 'Pending',
    dueDate: '2024-03-25',
    lastPayment: '2024-02-25',
  },
]

const stats = {
  totalMRR: '$800K',
  paidThisMonth: '$650K',
  pendingPayments: 15,
  overdueAmount: '$45K',
}

export default function HospitalBilling() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return <Badge variant="success">Paid</Badge>
      case 'Pending':
        return <Badge variant="warning">Pending</Badge>
      case 'Overdue':
        return <Badge variant="destructive">Overdue</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hospital Billing</h1>
          <p className="text-muted-foreground">SaaS billing management for hospitals</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Invoices
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.totalMRR}</p>
                <p className="text-xs text-muted-foreground">Monthly Recurring</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.paidThisMonth}</p>
                <p className="text-xs text-muted-foreground">Paid This Month</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Building2 className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.pendingPayments}</p>
                <p className="text-xs text-muted-foreground">Pending Payments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.overdueAmount}</p>
                <p className="text-xs text-muted-foreground">Overdue Amount</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search hospitals..." className="pl-10" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hospital</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Last Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hospitalBilling.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="font-medium">{bill.hospital}</TableCell>
                  <TableCell><Badge variant="outline">{bill.plan}</Badge></TableCell>
                  <TableCell className="font-medium">{bill.amount}</TableCell>
                  <TableCell className="text-muted-foreground">{bill.dueDate}</TableCell>
                  <TableCell className="text-muted-foreground">{bill.lastPayment}</TableCell>
                  <TableCell>{getStatusBadge(bill.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Mail className="h-4 w-4 mr-1" />
                        Remind
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
