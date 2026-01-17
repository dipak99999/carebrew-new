import { Link } from 'react-router-dom'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Building2,
  User,
  Calendar,
  DollarSign,
  ChevronRight,
  Link as LinkIcon,
  Clock,
  CheckCircle,
  MessageSquare
} from 'lucide-react'

interface Treatment {
  id: string
  procedure: string
  hospital: string
  doctor: string
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'negotiating'
  proposedDate: string
  totalCost: number
  blockchainHash?: string
}

const statusConfig = {
  pending: { label: 'Awaiting Confirmation', color: 'warning', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'success', icon: CheckCircle },
  in_progress: { label: 'In Progress', color: 'info', icon: Clock },
  completed: { label: 'Completed', color: 'default', icon: CheckCircle },
  negotiating: { label: 'In Negotiation', color: 'secondary', icon: MessageSquare },
}

interface ActiveTreatmentsProps {
  treatments: Treatment[]
}

export function ActiveTreatments({ treatments }: ActiveTreatmentsProps) {
  if (treatments.length === 0) {
    return (
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">Active Treatments</h2>
        <div className="text-center py-8">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">No active treatments</p>
          <Button asChild>
            <Link to="/find-care">Find Care</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="card-dashboard p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Active Treatments</h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/treatments" className="text-primary">
            View All <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="space-y-4">
        {treatments.map((treatment) => {
          const statusInfo = statusConfig[treatment.status]
          const StatusIcon = statusInfo.icon

          return (
            <div
              key={treatment.id}
              className="p-4 rounded-xl border border-border/50 bg-card hover:border-primary/20 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{treatment.procedure}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      {treatment.hospital}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {treatment.doctor}
                    </span>
                  </div>
                </div>
                <Badge variant={statusInfo.color as any} className="gap-1">
                  <StatusIcon className="h-3 w-3" />
                  {statusInfo.label}
                </Badge>
              </div>

              <div className="flex items-center gap-6 text-sm mb-3">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Proposed: {treatment.proposedDate}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <span>{formatCurrency(treatment.totalCost)}</span>
                </div>
              </div>

              {treatment.blockchainHash && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 p-2 rounded-lg bg-primary/5">
                  <LinkIcon className="h-3.5 w-3.5 text-primary" />
                  <span>Smart Contract:</span>
                  <code className="text-primary">{treatment.blockchainHash}</code>
                </div>
              )}

              <div className="flex items-center gap-2 pt-3 border-t border-border/50">
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <Link to={`/treatments/${treatment.id}`}>View Details</Link>
                </Button>
                {treatment.status === 'pending' && (
                  <>
                    <Button variant="default" size="sm" className="flex-1">
                      Accept
                    </Button>
                    <Button variant="ghost" size="sm">
                      Negotiate
                    </Button>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
