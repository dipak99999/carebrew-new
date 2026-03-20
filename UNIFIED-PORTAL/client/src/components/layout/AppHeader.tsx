import { useAuth } from '@/contexts/AuthContext';
import { usePortal } from '@/contexts/PortalContext';
import { Bell, Search } from 'lucide-react';

const PORTAL_LABELS: Record<string, string> = {
  doctor: 'Doctor Portal',
  'hospital-admin': 'Hospital Administration',
  'hospital-mgmt': 'Hospital Management',
};

export default function AppHeader() {
  const { user } = useAuth();
  const { activePortal } = usePortal();

  return (
    <header className="h-16 border-b border-[#1a2f23] bg-[#0a0f0d]/95 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">
          {activePortal ? PORTAL_LABELS[activePortal] : 'Dashboard'}
        </h2>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input type="text" placeholder="Search..." className="h-9 w-64 pl-10 pr-4 bg-[#111a15] border border-[#1a2f23] rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-500/50" />
        </div>
        <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
          <Bell className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="hidden md:block">
            <p className="text-sm text-white">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
