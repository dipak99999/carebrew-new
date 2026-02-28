import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useAuth } from '@/contexts/AuthContext'
import { useMenu } from '@/contexts/MenuContext'
import { getIconByName, getDefaultIcon } from '@/lib/icon-map'
import { FlattenedMenuItem } from '@/services/menus.service'
import {
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  Loader2,
} from 'lucide-react'

interface AppSidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const location = useLocation()
  const { logout } = useAuth()
  const { mainMenuItems, bottomMenuItems, isLoading } = useMenu()
  const [openItems, setOpenItems] = useState<string[]>([])

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const isChildActive = (item: FlattenedMenuItem) => {
    if (!item.children) return false
    return item.children.some((child) => location.pathname === child.path)
  }

  const toggleOpen = (key: string) => {
    setOpenItems((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
    )
  }

  const NavItem = ({ item }: { item: FlattenedMenuItem }) => {
    const active = isActive(item.path)
    const hasChildren = item.children && item.children.length > 0
    const isOpen = openItems.includes(item.key) || isChildActive(item)
    const IconComponent = getIconByName(item.icon) || getDefaultIcon()

    if (collapsed) {
      const content = (
        <NavLink
          to={hasChildren ? item.children![0].path : item.path}
          className={cn(
            'flex items-center justify-center p-3 rounded-xl transition-all duration-200 relative',
            active
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          <IconComponent className="h-5 w-5" />
          {item.badge && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-white">
              {item.badge}
            </span>
          )}
        </NavLink>
      )

      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="flex items-center gap-2">
            {item.label}
            {item.badge && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </TooltipContent>
        </Tooltip>
      )
    }

    if (hasChildren) {
      return (
        <Collapsible open={isOpen} onOpenChange={() => toggleOpen(item.key)}>
          <CollapsibleTrigger asChild>
            <button
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <IconComponent className="h-5 w-5 flex-shrink-0" />
              <span className="font-medium text-sm flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white mr-1">
                  {item.badge}
                </span>
              )}
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  isOpen && 'transform rotate-180'
                )}
              />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pl-8 mt-1 space-y-1">
            {item.children!.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={cn(
                  'block px-3 py-2 rounded-lg text-sm transition-colors',
                  location.pathname === child.path
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {child.label}
              </NavLink>
            ))}
          </CollapsibleContent>
        </Collapsible>
      )
    }

    return (
      <NavLink
        to={item.path}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
          active
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
        )}
      >
        <IconComponent className="h-5 w-5 flex-shrink-0" />
        <span className="font-medium text-sm">{item.label}</span>
        {item.badge && (
          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            {item.badge}
          </span>
        )}
      </NavLink>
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
          <div
            className={cn(
              'flex h-16 items-center border-b border-sidebar-border px-4',
              collapsed && 'justify-center'
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              {!collapsed && (
                <div className="flex flex-col">
                  <span className="font-heading font-bold text-lg text-primary">CareBrew+</span>
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Hospital Admin
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Main Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="flex flex-col gap-1">
              {!collapsed && (
                <span className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Main Menu
                </span>
              )}
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : mainMenuItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center px-2">
                  <span className="text-xs text-muted-foreground">
                    {collapsed ? '' : 'No menu items configured. Please contact administrator.'}
                  </span>
                </div>
              ) : (
                mainMenuItems.map((item) => (
                  <NavItem key={item.key} item={item} />
                ))
              )}
            </nav>
          </ScrollArea>

          {/* Bottom Navigation */}
          <div className="border-t border-sidebar-border p-3">
            <nav className="flex flex-col gap-1">
              {bottomMenuItems.map((item) => (
                <NavItem key={item.key} item={item} />
              ))}

              {/* Logout */}
              <button
                onClick={logout}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full',
                  'text-muted-foreground hover:text-destructive hover:bg-destructive/10',
                  collapsed && 'justify-center'
                )}
              >
                <LogOut className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span className="font-medium text-sm">Logout</span>}
              </button>
            </nav>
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
