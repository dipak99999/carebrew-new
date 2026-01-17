import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Link2,
  Search,
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Hash,
  FileText,
} from 'lucide-react'

const transactions = [
  {
    id: '1',
    txHash: '0x8f4e...3a2b',
    type: 'Record Anchor',
    description: 'Medical record anchored',
    status: 'Confirmed',
    blockNumber: 18234567,
    timestamp: '2024-03-15 14:30:22',
    gasUsed: '45,230',
  },
  {
    id: '2',
    txHash: '0x2b7c...9d1e',
    type: 'Consent Grant',
    description: 'Patient consent recorded',
    status: 'Confirmed',
    blockNumber: 18234568,
    timestamp: '2024-03-15 14:28:15',
    gasUsed: '32,100',
  },
  {
    id: '3',
    txHash: '0x6f9a...4c8d',
    type: 'Record Update',
    description: 'Treatment record updated',
    status: 'Pending',
    blockNumber: null,
    timestamp: '2024-03-15 14:25:00',
    gasUsed: '-',
  },
  {
    id: '4',
    txHash: '0x1d5e...7b2f',
    type: 'Access Log',
    description: 'Record access logged',
    status: 'Confirmed',
    blockNumber: 18234569,
    timestamp: '2024-03-15 14:20:44',
    gasUsed: '28,500',
  },
]

const stats = {
  totalTransactions: 45892,
  pendingTransactions: 12,
  failedTransactions: 3,
  avgGasPrice: '25 Gwei',
}

export default function TransactionLog() {
  const [searchQuery, setSearchQuery] = useState('')

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return <Badge variant="success">Confirmed</Badge>
      case 'Pending':
        return <Badge variant="warning">Pending</Badge>
      case 'Failed':
        return <Badge variant="destructive">Failed</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transaction Log</h1>
          <p className="text-muted-foreground">View all blockchain transactions</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Transactions', value: stats.totalTransactions.toLocaleString(), icon: Link2, color: 'primary' },
          { label: 'Pending', value: stats.pendingTransactions, icon: Clock, color: 'warning' },
          { label: 'Failed', value: stats.failedTransactions, icon: AlertTriangle, color: 'destructive' },
          { label: 'Avg Gas Price', value: stats.avgGasPrice, icon: Hash, color: 'info' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-${stat.color}/10`}>
                  <stat.icon className={`h-5 w-5 text-${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by transaction hash..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction Hash</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Block</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Gas Used</TableHead>
                <TableHead>Time</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-mono text-sm">{tx.txHash}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      {tx.type}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{tx.description}</TableCell>
                  <TableCell className="font-mono">{tx.blockNumber || '-'}</TableCell>
                  <TableCell>{getStatusBadge(tx.status)}</TableCell>
                  <TableCell className="font-mono">{tx.gasUsed}</TableCell>
                  <TableCell className="text-muted-foreground">{tx.timestamp}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost">
                      <ExternalLink className="h-4 w-4" />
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
