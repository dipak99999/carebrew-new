import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { useMenu } from '@/contexts/MenuContext';
import { useAuth } from '@/contexts/AuthContext';
import { getIconByName, getDefaultIcon } from '@/lib/icon-map';
import { FlattenedMenuItem } from '@/services/menus.service';
import {
  Briefcase,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Loader2,
} from 'lucide-react';

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

// Path redirection map for Agency Portal
const pathRedirectMap: Record<string, string> = {
  '/patient_management': '/patients',
  '/hospital_network': '/hospitals',
  '/treatment_coordination': '/treatments',
  '/travel_logistics': '/travel',
  '/communication': '/messages',
};

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { mainMenuItems, bottomMenuItems, isLoading } = useMenu();
  const { logout } = useAuth();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const isActive = (path: string) => {
    const actualPath = pathRedirectMap[path] || path;
    if (actualPath === '/') return location.pathname === '/';
    return location.pathname.startsWith(actualPath);
  };

  const toggleExpanded = (key: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const NavItem = ({ item, level = 0 }: { item: FlattenedMenuItem; level?: number }) => {
    const IconComponent = getIconByName(item.icon) || getDefaultIcon();
    const actualPath = pathRedirectMap[item.path] || item.path;
    const active = isActive(item.path);
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.key);

    const handleClick = (e: React.MouseEvent) => {
      if (hasChildren) {
        e.preventDefault();
        toggleExpanded(item.key);
      }
    };

    const content = (
      <div>
        <NavLink
          to={hasChildren ? '#' : actualPath}
          onClick={handleClick}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative',
            active && !hasChildren
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted',
            level > 0 && 'ml-4'
          )}
        >
          <IconComponent className={cn('h-5 w-5 flex-shrink-0', active && !hasChildren && 'text-primary-foreground')} />
          {!collapsed && (
            <>
              <span className="font-medium text-sm flex-1">{item.label}</span>
              {item.badge && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
              {hasChildren && (
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    isExpanded && 'rotate-180'
                  )}
                />
              )}
            </>
          )}
          {collapsed && item.badge && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-white">
              {item.badge}
            </span>
          )}
        </NavLink>

        {/* Render children if expanded */}
        {hasChildren && isExpanded && !collapsed && (
          <div className="mt-1 space-y-1">
            {item.children!.map((child) => (
              <NavItem key={child.key} item={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );

    if (collapsed && !hasChildren) {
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
      );
    }

    return content;
  };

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
                <Briefcase className="h-5 w-5 text-white" />
              </div>
              {!collapsed && (
                <div className="flex flex-col">
                  <span className="font-heading font-bold text-lg text-primary">CareBrew+</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Agency Portal</span>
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
              ) : mainMenuItems.length > 0 ? (
                mainMenuItems.map((item) => (
                  <NavItem key={item.key} item={item} />
                ))
              ) : (
                <div className="text-center py-4 text-sm text-muted-foreground">
                  No menu items configured
                </div>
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
              {collapsed ? (
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleLogout}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full',
                        'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                      )}
                    >
                      <LogOut className="h-5 w-5 flex-shrink-0" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Logout</TooltipContent>
                </Tooltip>
              ) : (
                <button
                  onClick={handleLogout}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full',
                    'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                  )}
                >
                  <LogOut className="h-5 w-5 flex-shrink-0" />
                  <span className="font-medium text-sm">Logout</span>
                </button>
              )}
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
  );
}
