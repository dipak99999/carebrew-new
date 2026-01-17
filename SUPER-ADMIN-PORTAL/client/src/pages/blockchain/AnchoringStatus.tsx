import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Anchor,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const anchoringData = [
  { time: '00:00', anchored: 120, pending: 5 },
  { time: '04:00', anchored: 85, pending: 8 },
  { time: '08:00', anchored: 210, pending: 12 },
  { time: '12:00', anchored: 340, pending: 15 },
  { time: '16:00', anchored: 280, pending: 10 },
  { time: '20:00', anchored: 195, pending: 7 },
]

const stats = {
  totalAnchored: 1245892,
  pendingAnchoring: 23,
  failedAnchoring: 2,
  avgAnchoringTime: '2.3s',
  successRate: 99.8,
}

const recentAnchoring = [
  { id: '1', recordType: 'Medical Record', status: 'Anchored', time: '2 mins ago' },
  { id: '2', recordType: 'Consent', status: 'Anchored', time: '5 mins ago' },
  { id: '3', recordType: 'Treatment Plan', status: 'Pending', time: '8 mins ago' },
  { id: '4', recordType: 'Lab Results', status: 'Anchored', time: '12 mins ago' },
  { id: '5', recordType: 'Prescription', status: 'Anchored', time: '15 mins ago' },
]

export default function AnchoringStatus() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Anchoring Status</h1>
        <p className="text-muted-foreground">Monitor record anchoring to blockchain</p>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Anchor className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.totalAnchored.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Anchored</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.pendingAnchoring}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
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
                <p className="text-xl font-bold">{stats.failedAnchoring}</p>
                <p className="text-xs text-muted-foreground">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <RefreshCw className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.avgAnchoringTime}</p>
                <p className="text-xs text-muted-foreground">Avg Time</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.successRate}%</p>
                <p className="text-xs text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Anchoring Activity (24h)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={anchoringData}>
                  <defs>
                    <linearGradient id="colorAnchored" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3d9970" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3d9970" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="anchored"
                    stroke="#3d9970"
                    fillOpacity={1}
                    fill="url(#colorAnchored)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Anchoring</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAnchoring.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    {item.status === 'Anchored' ? (
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    ) : (
                      <Clock className="h-5 w-5 text-warning" />
                    )}
                    <span className="font-medium">{item.recordType}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={item.status === 'Anchored' ? 'success' : 'warning'}>
                      {item.status}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
