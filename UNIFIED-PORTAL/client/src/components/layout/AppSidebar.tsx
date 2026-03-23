import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePortal } from '@/contexts/PortalContext';
import { useMenu, MenuItem } from '@/contexts/MenuContext';
import { getIcon } from '@/lib/icon-map';
import { cn } from '@/lib/utils';
import {
  Shield, ChevronLeft, ChevronRight, LogOut, ChevronDown,
  Stethoscope, Building2, Hospital, Heart,
} from 'lucide-react';
import { PortalType } from '@/contexts/AuthContext';

const PORTAL_META: Record<string, { label: string; icon: any; color: string }> = {
  doctor: { label: 'Doctor Portal', icon: Stethoscope, color: 'text-primary' },
  'hospital-admin': { label: 'Hospital Admin', icon: Building2, color: 'text-primary' },
  'hospital-mgmt': { label: 'Hospital Mgmt', icon: Hospital, color: 'text-primary' },
  patient: { label: 'Patient Portal', icon: Heart, color: 'text-rose-500' },
};

function NavItem({ item, collapsed }: { item: MenuItem; collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const Icon = getIcon(item.icon);
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <div>
        <button onClick={() => setOpen(!open)}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors',
            'text-muted-foreground hover:text-foreground hover:bg-muted',
            collapsed && 'justify-center px-2'
          )}>
          <Icon className="h-5 w-5 flex-shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left truncate">{item.label}</span>
              <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
            </>
          )}
        </button>
        {open && !collapsed && (
          <div className="ml-4 pl-4 border-l border-border mt-1 space-y-1">
            {item.children!.map(child => <NavItem key={child.path} item={child} collapsed={false} />)}
          </div>
        )}
      </div>
    );
  }

  // Use 'end' prop for dashboard routes to prevent partial matching
  // Dashboard routes like /doctor, /hospital, /patient should only match exactly
  const isDashboardRoute = ['/doctor', '/hospital', '/management', '/patient'].includes(item.path);

  return (
    <NavLink
      to={item.path}
      end={isDashboardRoute}
      className={({ isActive }) => cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
        isActive ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted',
        collapsed && 'justify-center px-2',
      )}
    >
      <Icon className="h-5 w-5 flex-shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && (
        <span className="ml-auto bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
          {item.badge}
        </span>
      )}
    </NavLink>
  );
}

export default function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { activePortal, setActivePortal, availablePortals } = usePortal();
  const { menuItems, bottomItems } = useMenu();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const meta = activePortal ? PORTAL_META[activePortal] : null;

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <aside className={cn(
      'fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border flex flex-col z-40 transition-all duration-300',
      collapsed ? 'w-[72px]' : 'w-64',
    )}>
      {/* Logo */}
      <div className={cn('flex items-center gap-3 p-4 border-b border-sidebar-border', collapsed && 'justify-center')}>
        <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0">
          <Shield className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-foreground text-sm">CareBrew+</p>
            <p className="text-xs text-primary">{meta?.label || 'Unified Portal'}</p>
          </div>
        )}
      </div>

      {/* Portal Switcher */}
      {availablePortals.length > 1 && (
        <div className="px-3 py-2 border-b border-sidebar-border relative">
          <button onClick={() => setSwitcherOpen(!switcherOpen)}
            className={cn(
              'flex items-center gap-2 w-full px-2 py-2 rounded-lg bg-muted border border-border hover:border-primary/30 transition-all text-sm',
              collapsed && 'justify-center'
            )}>
            {meta && <meta.icon className={cn('h-4 w-4 flex-shrink-0', meta.color)} />}
            {!collapsed && meta && (
              <>
                <span className="text-foreground truncate flex-1 text-left text-xs">{meta.label}</span>
                <ChevronDown className={cn('h-3 w-3 text-muted-foreground transition-transform', switcherOpen && 'rotate-180')} />
              </>
            )}
          </button>
          {switcherOpen && (
            <div className={cn(
              'absolute bg-card border border-border rounded-lg shadow-xl z-50 py-1 min-w-[180px]',
              collapsed ? 'left-full ml-2 top-0' : 'left-3 right-3 top-full mt-1'
            )}>
              {availablePortals.map(pid => {
                const pm = PORTAL_META[pid];
                if (!pm) return null;
                return (
                  <button key={pid} onClick={() => {
                    setActivePortal(pid as PortalType);
                    setSwitcherOpen(false);
                    const routes: Record<string, string> = { doctor: '/doctor', 'hospital-admin': '/hospital', 'hospital-mgmt': '/management', patient: '/patient' };
                    navigate(routes[pid] || '/');
                  }} className={cn(
                    'flex items-center gap-3 w-full px-3 py-2.5 text-sm transition-colors',
                    pid === activePortal ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}>
                    <pm.icon className={cn('h-4 w-4', pm.color)} /><span>{pm.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main menu label */}
      {!collapsed && (
        <div className="px-3 pt-4 pb-2">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Main Menu
          </span>
        </div>
      )}

      {/* Main menu */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {menuItems.map(item => <NavItem key={item.path} item={item} collapsed={collapsed} />)}
      </nav>

      {/* Bottom menu */}
      {bottomItems.length > 0 && (
        <div className="px-3 py-2 border-t border-sidebar-border space-y-1">
          {bottomItems.map(item => <NavItem key={item.path} item={item} collapsed={collapsed} />)}
        </div>
      )}

      {/* User + Logout */}
      <div className="px-3 py-3 border-t border-sidebar-border">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
              {user.firstName?.[0]}{user.lastName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout} className={cn(
          'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors',
          collapsed && 'justify-center px-2'
        )}>
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(!collapsed)} className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors z-50">
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </aside>
  );
}
