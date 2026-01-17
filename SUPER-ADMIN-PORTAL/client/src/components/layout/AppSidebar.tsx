import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import {
  LayoutDashboard,
  Users,
  Building2,
  Link2,
  CreditCard,
  BarChart3,
  Settings2,
  Shield,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { useState } from 'react'

interface AppSidebarProps {
  collapsed: boolean
  onToggle: () => void
}

interface NavSection {
  icon: React.ElementType
  label: string
  basePath: string
  items: { label: string; path: string }[]
}

const navSections: NavSection[] = [
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    basePath: '/',
    items: [{ label: 'Overview', path: '/' }],
  },
  {
    icon: Users,
    label: 'User Management',
    basePath: '/users',
    items: [
      { label: 'All Users', path: '/users' },
      { label: 'Verification Queue', path: '/users/verification' },
      { label: 'User Activity', path: '/users/activity' },
    ],
  },
  {
    icon: Building2,
    label: 'Hospital Onboarding',
    basePath: '/hospitals',
    items: [
      { label: 'Onboarding Pipeline', path: '/hospitals/onboarding' },
      { label: 'Credential Review', path: '/hospitals/credentials' },
    ],
  },
  {
    icon: Link2,
    label: 'Blockchain',
    basePath: '/blockchain',
    items: [
      { label: 'Transaction Log', path: '/blockchain/transactions' },
      { label: 'Smart Contracts', path: '/blockchain/contracts' },
      { label: 'Anchoring Status', path: '/blockchain/anchoring' },
      { label: 'Node Health', path: '/blockchain/nodes' },
    ],
  },
  {
    icon: CreditCard,
    label: 'Billing & Revenue',
    basePath: '/billing',
    items: [
      { label: 'Platform Revenue', path: '/billing/revenue' },
      { label: 'Hospital Billing', path: '/billing/hospitals' },
      { label: 'Agency Billing', path: '/billing/agencies' },
      { label: 'Payment Gateway', path: '/billing/gateway' },
    ],
  },
  {
    icon: BarChart3,
    label: 'Analytics',
    basePath: '/analytics',
    items: [
      { label: 'User Analytics', path: '/analytics/users' },
      { label: 'Transaction Analytics', path: '/analytics/transactions' },
      { label: 'Geographic Analytics', path: '/analytics/geographic' },
      { label: 'Revenue Analytics', path: '/analytics/revenue' },
    ],
  },
  {
    icon: Settings2,
    label: 'System Config',
    basePath: '/system',
    items: [
      { label: 'Feature Flags', path: '/system/features' },
      { label: 'Pricing Config', path: '/system/pricing' },
      { label: 'Integrations', path: '/system/integrations' },
      { label: 'Email Templates', path: '/system/templates' },
    ],
  },
  {
    icon: Shield,
    label: 'Compliance',
    basePath: '/compliance',
    items: [
      { label: 'Audit Logs', path: '/compliance/audit' },
      { label: 'Security Alerts', path: '/compliance/security' },
      { label: 'Compliance Reports', path: '/compliance/reports' },
      { label: 'Data Exports', path: '/compliance/exports' },
    ],
  },
  {
    icon: Settings,
    label: 'Settings',
    basePath: '/settings',
    items: [
      { label: 'Admin Users', path: '/settings/admins' },
      { label: 'Roles & Permissions', path: '/settings/roles' },
      { label: 'System Settings', path: '/settings/system' },
    ],
  },
]

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const location = useLocation()
  const [expandedSections, setExpandedSections] = useState<string[]>(['Dashboard'])

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const isSectionActive = (basePath: string) => {
    if (basePath === '/') return location.pathname === '/'
    return location.pathname.startsWith(basePath)
  }

  const toggleSection = (label: string) => {
    setExpandedSections((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    )
  }

  const NavSection = ({ section }: { section: NavSection }) => {
    const active = isSectionActive(section.basePath)
    const expanded = expandedSections.includes(section.label) || active

    if (collapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <NavLink
              to={section.items[0].path}
              className={cn(
                'flex items-center justify-center p-2.5 rounded-xl transition-all duration-200',
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <section.icon className="h-5 w-5" />
            </NavLink>
          </TooltipTrigger>
          <TooltipContent side="right" className="flex flex-col gap-1">
            <span className="font-medium">{section.label}</span>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'text-xs px-2 py-1 rounded hover:bg-muted',
                    isActive(item.path) && 'text-primary font-medium'
                  )}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      )
    }

    return (
      <div className="space-y-1">
        <button
          onClick={() => section.items.length > 1 && toggleSection(section.label)}
          className={cn(
            'flex items-center justify-between w-full px-3 py-2.5 rounded-xl transition-all duration-200 group',
            active
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          <div className="flex items-center gap-3">
            <section.icon className={cn('h-5 w-5', active && 'text-primary')} />
            <span className="font-medium text-sm">{section.label}</span>
          </div>
          {section.items.length > 1 && (
            expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )
          )}
        </button>
        {expanded && section.items.length > 1 && (
          <div className="ml-8 space-y-1">
            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'block px-3 py-2 rounded-lg text-sm transition-all duration-200',
                  isActive(item.path)
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
        {section.items.length === 1 && (
          <NavLink
            to={section.items[0].path}
            className="hidden"
          />
        )}
      </div>
    )
  }

  return (
    <TooltipProvider>
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border bg-sidebar sidebar-theme transition-all duration-300',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className={cn('flex h-16 items-center border-b border-sidebar-border px-4', collapsed && 'justify-center')}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary">
                <Shield className="h-5 w-5 text-white" />
              </div>
              {!collapsed && (
                <div className="flex flex-col">
                  <span className="font-heading font-bold text-lg text-primary">MediBridge</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Super Admin</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="flex flex-col gap-1">
              {!collapsed && (
                <span className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Platform
                </span>
              )}
              {navSections.slice(0, 6).map((section) => (
                <NavSection key={section.label} section={section} />
              ))}

              {!collapsed && (
                <span className="px-3 mt-4 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Administration
                </span>
              )}
              {navSections.slice(6).map((section) => (
                <NavSection key={section.label} section={section} />
              ))}
            </nav>
          </ScrollArea>

          {/* Logout */}
          <div className="border-t border-sidebar-border p-3">
            <button
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full',
                'text-muted-foreground hover:text-destructive hover:bg-destructive/10',
                collapsed && 'justify-center'
              )}
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium text-sm">Logout</span>}
            </button>
          </div>

          {/* Collapse Toggle */}
          <div className="border-t border-sidebar-border p-3">
            <button
              onClick={onToggle}
              className={cn(
                'flex items-center justify-center w-full py-2 rounded-lg transition-colors',
                'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  )
}
