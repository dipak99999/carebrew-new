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
  doctor: { label: 'Doctor Portal', icon: Stethoscope, color: 'text-emerald-400' },
  'hospital-admin': { label: 'Hospital Admin', icon: Building2, color: 'text-teal-400' },
  'hospital-mgmt': { label: 'Hospital Mgmt', icon: Hospital, color: 'text-cyan-400' },
  patient: { label: 'Patient Portal', icon: Heart, color: 'text-rose-400' },
};

function NavItem({ item, collapsed }: { item: MenuItem; collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const Icon = getIcon(item.icon);
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <div>
        <button onClick={() => setOpen(!open)}
          className={cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors text-gray-400 hover:text-white hover:bg-[#111a15]', collapsed && 'justify-center px-2')}>
          <Icon className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <><span className="flex-1 text-left truncate">{item.label}</span><ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} /></>}
        </button>
        {open && !collapsed && (
          <div className="ml-4 pl-4 border-l border-[#1a2f23] mt-1 space-y-1">
            {item.children!.map(child => <NavItem key={child.path} item={child} collapsed={false} />)}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink to={item.path} className={({ isActive }) => cn(
      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
      isActive ? 'bg-primary/10 text-primary font-medium' : 'text-gray-400 hover:text-white hover:bg-[#111a15]',
      collapsed && 'justify-center px-2',
    )}>
      <Icon className="h-5 w-5 flex-shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && <span className="ml-auto bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full">{item.badge}</span>}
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
      'fixed left-0 top-0 h-full bg-[#0a0f0d] border-r border-[#1a2f23] flex flex-col z-40 transition-all duration-300',
      collapsed ? 'w-[72px]' : 'w-64',
    )}>
      {/* Logo */}
      <div className={cn('flex items-center gap-3 p-4 border-b border-[#1a2f23]', collapsed && 'justify-center')}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
          <Shield className="h-5 w-5 text-white" />
        </div>
        {!collapsed && <div><p className="font-bold text-white text-sm">CareBrew+</p><p className="text-xs text-emerald-400/80">Unified Portal</p></div>}
      </div>

      {/* Portal Switcher */}
      {availablePortals.length > 1 && (
        <div className="px-3 py-2 border-b border-[#1a2f23] relative">
          <button onClick={() => setSwitcherOpen(!switcherOpen)}
            className={cn('flex items-center gap-2 w-full px-2 py-2 rounded-lg bg-[#111a15] border border-[#1a2f23] hover:border-emerald-500/30 transition-all text-sm', collapsed && 'justify-center')}>
            {meta && <meta.icon className={cn('h-4 w-4 flex-shrink-0', meta.color)} />}
            {!collapsed && meta && <><span className="text-gray-300 truncate flex-1 text-left text-xs">{meta.label}</span><ChevronDown className={cn('h-3 w-3 text-gray-500 transition-transform', switcherOpen && 'rotate-180')} /></>}
          </button>
          {switcherOpen && (
            <div className={cn('absolute bg-[#111a15] border border-[#1a2f23] rounded-lg shadow-xl z-50 py-1 min-w-[180px]', collapsed ? 'left-full ml-2 top-0' : 'left-3 right-3 top-full mt-1')}>
              {availablePortals.map(pid => {
                const pm = PORTAL_META[pid];
                if (!pm) return null;
                return (
                  <button key={pid} onClick={() => {
                    setActivePortal(pid as PortalType);
                    setSwitcherOpen(false);
                    const routes: Record<string, string> = { doctor: '/doctor', 'hospital-admin': '/hospital', 'hospital-mgmt': '/management', patient: '/patient' };
                    navigate(routes[pid] || '/');
                  }} className={cn('flex items-center gap-3 w-full px-3 py-2.5 text-sm transition-colors', pid === activePortal ? 'bg-emerald-500/10 text-emerald-400' : 'text-gray-400 hover:bg-[#1a2f23] hover:text-white')}>
                    <pm.icon className={cn('h-4 w-4', pm.color)} /><span>{pm.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map(item => <NavItem key={item.path} item={item} collapsed={collapsed} />)}
      </nav>

      {/* Bottom menu */}
      {bottomItems.length > 0 && (
        <div className="px-3 py-2 border-t border-[#1a2f23] space-y-1">
          {bottomItems.map(item => <NavItem key={item.path} item={item} collapsed={collapsed} />)}
        </div>
      )}

      {/* User + Logout */}
      <div className="px-3 py-3 border-t border-[#1a2f23]">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">
              {user.firstName?.[0]}{user.lastName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout} className={cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-colors', collapsed && 'justify-center px-2')}>
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(!collapsed)} className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#111a15] border border-[#1a2f23] flex items-center justify-center text-gray-400 hover:text-white hover:border-emerald-500/50 transition-colors z-50">
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </aside>
  );
}
