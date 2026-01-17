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
  Briefcase,
  Search,
  Download,
  DollarSign,
  CheckCircle2,
  Clock,
  Mail,
} from 'lucide-react'

const agencyBilling = [
  { id: '1', agency: 'MediTravel International', plan: 'Premium', amount: '$500', status: 'Active', nextBilling: '2024-04-01', patients: 245 },
  { id: '2', agency: 'Global Health Tours', plan: 'Standard', amount: '$250', status: 'Active', nextBilling: '2024-04-05', patients: 120 },
  { id: '3', agency: 'Care Connect Agency', plan: 'Premium', amount: '$500', status: 'Active', nextBilling: '2024-04-10', patients: 189 },
  { id: '4', agency: 'Health Bridge Co', plan: 'Basic', amount: '$100', status: 'Trial', nextBilling: '2024-04-15', patients: 25 },
]

const stats = {
  totalAgencies: 156,
  activeSubscriptions: 142,
  trialAccounts: 14,
  monthlyRevenue: '$45K',
}

export default function AgencyBilling() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Agency Billing</h1>
          <p className="text-muted-foreground">Subscription billing for medical tourism agencies</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.totalAgencies}</p>
                <p className="text-xs text-muted-foreground">Total Agencies</p>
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
                <p className="text-xl font-bold">{stats.activeSubscriptions}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <Clock className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.trialAccounts}</p>
                <p className="text-xs text-muted-foreground">On Trial</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <DollarSign className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.monthlyRevenue}</p>
                <p className="text-xs text-muted-foreground">Monthly Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search agencies..." className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Agency</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount/mo</TableHead>
                <TableHead>Patients</TableHead>
                <TableHead>Next Billing</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agencyBilling.map((agency) => (
                <TableRow key={agency.id}>
                  <TableCell className="font-medium">{agency.agency}</TableCell>
                  <TableCell><Badge variant="outline">{agency.plan}</Badge></TableCell>
                  <TableCell className="font-medium">{agency.amount}</TableCell>
                  <TableCell>{agency.patients}</TableCell>
                  <TableCell className="text-muted-foreground">{agency.nextBilling}</TableCell>
                  <TableCell>
                    <Badge variant={agency.status === 'Active' ? 'success' : 'info'}>
                      {agency.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline">
                      <Mail className="h-4 w-4" />
                    </Button>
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
