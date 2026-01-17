import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  FileText,
  ArrowRight,
  Building2,
  User,
  Calendar
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

interface Claim {
  id: string
  claimId: string
  patientName: string
  hospitalName: string
  procedure: string
  amount: number
  status: 'pending' | 'under-review' | 'approved' | 'rejected' | 'disputed'
  submittedAt: string
  blockchainHash?: string
}

interface RecentClaimsProps {
  claims: Claim[]
}

const statusConfig = {
  'pending': { label: 'Pending', variant: 'pending' as const },
  'under-review': { label: 'Under Review', variant: 'info' as const },
  'approved': { label: 'Approved', variant: 'approved' as const },
  'rejected': { label: 'Rejected', variant: 'rejected' as const },
  'disputed': { label: 'Disputed', variant: 'warning' as const },
}

export function RecentClaims({ claims }: RecentClaimsProps) {
  return (
    <Card className="card-dashboard">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Recent Claims
        </CardTitle>
        <Button variant="ghost" size="sm" className="text-xs">
          View All
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {claims.map((claim) => {
              const status = statusConfig[claim.status]
              return (
                <div
                  key={claim.id}
                  className="p-4 rounded-xl border border-border/50 hover:border-primary/30 transition-colors bg-card cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-primary">
                          {claim.claimId}
                        </span>
                        <Badge variant={status.variant} className="text-[10px]">
                          {status.label}
                        </Badge>
                      </div>
                      <p className="font-medium text-sm mt-2">{claim.procedure}</p>
                      <div className="flex flex-col gap-1.5 mt-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          <span>{claim.patientName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Building2 className="h-3 w-3" />
                          <span>{claim.hospitalName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(claim.submittedAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">
                        {formatCurrency(claim.amount)}
                      </p>
                      {claim.blockchainHash && (
                        <p className="text-[10px] text-muted-foreground font-mono mt-1">
                          {truncateHash(claim.blockchainHash)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
