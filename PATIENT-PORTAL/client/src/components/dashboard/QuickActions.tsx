import { Link } from 'react-router-dom'
import {
  Upload,
  Search,
  MessageSquare,
  Video,
  FolderHeart,
  Calendar,
  FileText,
  Share2
} from 'lucide-react'

const actions = [
  {
    icon: Upload,
    label: 'Upload Record',
    description: 'Add new medical document',
    href: '/health-wallet/upload',
    color: 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white',
  },
  {
    icon: Search,
    label: 'Find Doctor',
    description: 'Search verified providers',
    href: '/find-care',
    color: 'bg-secondary/10 text-secondary group-hover:bg-secondary group-hover:text-white',
  },
  {
    icon: MessageSquare,
    label: 'Message Provider',
    description: 'Contact your care team',
    href: '/messages',
    color: 'bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white',
  },
  {
    icon: Video,
    label: 'Video Consult',
    description: 'Schedule teleconsultation',
    href: '/messages',
    color: 'bg-info/10 text-info group-hover:bg-info group-hover:text-white',
  },
]

export function QuickActions() {
  return (
    <div className="card-dashboard p-6">
      <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {actions.map((action) => (
          <Link
            key={action.label}
            to={action.href}
            className="quick-action-btn group"
          >
            <div className={`p-3 rounded-xl transition-all duration-200 ${action.color}`}>
              <action.icon className="h-5 w-5" />
            </div>
            <span className="font-medium text-sm mt-2">{action.label}</span>
            <span className="text-[10px] text-muted-foreground text-center">
              {action.description}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
