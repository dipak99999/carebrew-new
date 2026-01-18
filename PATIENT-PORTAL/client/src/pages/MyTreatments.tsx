import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Building2,
  User,
  Calendar,
  DollarSign,
  ChevronRight,
  Clock,
  CheckCircle,
  MessageSquare,
  Link as LinkIcon,
  FileText,
} from 'lucide-react'
import { treatmentsService } from '@/services/treatments.service'
import { toast } from 'sonner'

const statusConfig = {
  pending: { label: 'Awaiting Confirmation', color: 'warning', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'success', icon: CheckCircle },
  in_progress: { label: 'In Progress', color: 'info', icon: Clock },
  completed: { label: 'Completed', color: 'secondary', icon: CheckCircle },
  negotiating: { label: 'In Negotiation', color: 'default', icon: MessageSquare },
}

// Treatments will be loaded from API

export default function MyTreatments() {
  const [activeTreatments, setActiveTreatments] = useState<any[]>([])
  const [historyTreatments, setHistoryTreatments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTreatments()
  }, [])

  const loadTreatments = async () => {
    try {
      setLoading(true)
      const data = await treatmentsService.getTreatments()

      const active = data.filter(
        (t: any) => t.status !== 'completed' && t.status !== 'cancelled'
      )
      const history = data.filter(
        (t: any) => t.status === 'completed' || t.status === 'cancelled'
      )

      setActiveTreatments(active)
      setHistoryTreatments(history)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load treatments:', error)
      toast.error('Failed to load treatments')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Treatments</h1>
          <p className="text-muted-foreground">Track your treatment plans and history</p>
        </div>
        <Button asChild>
          <Link to="/find-care">Find Care</Link>
        </Button>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active ({activeTreatments.length})</TabsTrigger>
          <TabsTrigger value="history">History ({historyTreatments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4 mt-6">
          {activeTreatments.map((treatment) => {
            const config = statusConfig[treatment.status]
            const StatusIcon = config.icon
            return (
              <div key={treatment.id} className="card-dashboard p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{treatment.procedure}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Building2 className="h-4 w-4" />
                        {treatment.hospital}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {treatment.doctor}
                      </span>
                    </div>
                  </div>
                  <Badge variant={config.color as any} className="gap-1">
                    <StatusIcon className="h-3 w-3" />
                    {config.label}
                  </Badge>
                </div>

                <div className="flex items-center gap-6 text-sm mb-4">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Proposed: {formatDate(treatment.proposedDate)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span>{formatCurrency(treatment.totalCost)}</span>
                  </div>
                </div>

                {treatment.blockchainHash && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4 p-2 rounded-lg bg-primary/5">
                    <LinkIcon className="h-3.5 w-3.5 text-primary" />
                    <span>Smart Contract:</span>
                    <code className="text-primary">{treatment.blockchainHash}</code>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button variant="outline" asChild className="flex-1">
                    <Link to={`/treatments/${treatment.id}`}>View Details</Link>
                  </Button>
                  {treatment.status === 'pending' && (
                    <>
                      <Button className="flex-1">Accept</Button>
                      <Button variant="ghost">Negotiate</Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </TabsContent>

        <TabsContent value="history" className="space-y-4 mt-6">
          {historyTreatments.map((treatment) => (
            <div key={treatment.id} className="card-dashboard p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{treatment.procedure}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span>{treatment.hospital}</span>
                    <span>{treatment.doctor}</span>
                  </div>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Completed
                </Badge>
              </div>

              <div className="flex items-center gap-6 text-sm mb-4">
                <span>Completed: {formatDate(treatment.completedDate)}</span>
                <span className="font-medium">{formatCurrency(treatment.totalCost)}</span>
              </div>

              <Button variant="outline" asChild>
                <Link to={`/treatments/${treatment.id}`}>
                  <FileText className="h-4 w-4 mr-2" />
                  View Summary
                </Link>
              </Button>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
