import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  FileSearch,
  AlertTriangle,
  CreditCard,
  BarChart3,
  Building2,
  FileText
} from 'lucide-react'

const actions = [
  {
    icon: FileSearch,
    label: 'Review Claims',
    description: 'Process pending claims',
    path: '/claims/pending',
    color: 'bg-primary/10 text-primary hover:bg-primary/20',
  },
  {
    icon: AlertTriangle,
    label: 'Fraud Queue',
    description: 'Review flagged claims',
    path: '/fraud/flagged',
    color: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
  },
  {
    icon: CreditCard,
    label: 'Process Payments',
    description: 'Approved claims queue',
    path: '/payments/queue',
    color: 'bg-success/10 text-success hover:bg-success/20',
  },
  {
    icon: BarChart3,
    label: 'View Analytics',
    description: 'Claims & fraud reports',
    path: '/analytics',
    color: 'bg-info/10 text-info hover:bg-info/20',
  },
  {
    icon: Building2,
    label: 'Verify Provider',
    description: 'Check credentials',
    path: '/providers',
    color: 'bg-warning/10 text-warning hover:bg-warning/20',
  },
  {
    icon: FileText,
    label: 'New Claim',
    description: 'Manual entry',
    path: '/claims/new',
    color: 'bg-primary/10 text-primary hover:bg-primary/20',
  },
]

export function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {actions.map((action) => (
        <Button
          key={action.label}
          variant="outline"
          className="h-auto flex-col gap-2 p-4 hover:border-primary/30"
          onClick={() => navigate(action.path)}
        >
          <div className={`p-2 rounded-lg ${action.color} transition-colors`}>
            <action.icon className="h-5 w-5" />
          </div>
          <div className="text-center">
            <p className="font-medium text-sm">{action.label}</p>
            <p className="text-[10px] text-muted-foreground">{action.description}</p>
          </div>
        </Button>
      ))}
    </div>
  )
}
