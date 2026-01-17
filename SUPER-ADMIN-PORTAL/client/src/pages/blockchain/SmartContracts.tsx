import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  FileCode,
  CheckCircle2,
  Clock,
  ExternalLink,
  Copy,
  RefreshCw,
  Shield,
} from 'lucide-react'

const contracts = [
  {
    name: 'MedicalRecordRegistry',
    address: '0x1234...5678',
    version: 'v2.1.0',
    status: 'Active',
    deployedAt: '2024-01-15',
    txCount: 125000,
    lastActivity: '2 mins ago',
  },
  {
    name: 'ConsentManager',
    address: '0x2345...6789',
    version: 'v1.5.0',
    status: 'Active',
    deployedAt: '2024-01-15',
    txCount: 89000,
    lastActivity: '5 mins ago',
  },
  {
    name: 'AccessControl',
    address: '0x3456...7890',
    version: 'v1.2.0',
    status: 'Active',
    deployedAt: '2024-01-15',
    txCount: 45000,
    lastActivity: '10 mins ago',
  },
  {
    name: 'AuditLogger',
    address: '0x4567...8901',
    version: 'v1.0.0',
    status: 'Active',
    deployedAt: '2024-02-01',
    txCount: 230000,
    lastActivity: '1 min ago',
  },
]

export default function SmartContracts() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Smart Contracts</h1>
          <p className="text-muted-foreground">Deployed contracts status and management</p>
        </div>
        <Button>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {contracts.map((contract) => (
          <Card key={contract.name} className="card-stats">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <FileCode className="h-6 w-6 text-primary" />
                </div>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  {contract.status}
                </Badge>
              </div>

              <h3 className="font-semibold text-lg mb-1">{contract.name}</h3>
              <p className="text-xs text-muted-foreground mb-4">Version {contract.version}</p>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Address</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono">{contract.address}</span>
                    <Button size="icon" variant="ghost" className="h-6 w-6">
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Transactions</span>
                  <span className="font-medium">{contract.txCount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Last Activity</span>
                  <span className="text-success">{contract.lastActivity}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" className="flex-1">
                  <Shield className="h-4 w-4 mr-1" />
                  Verify
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Explorer
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contract Health Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {contracts.map((contract) => (
              <div key={contract.name} className="flex items-center gap-4">
                <div className="w-48 font-medium">{contract.name}</div>
                <div className="flex-1">
                  <Progress value={100} className="h-2" />
                </div>
                <Badge variant="success">Healthy</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
