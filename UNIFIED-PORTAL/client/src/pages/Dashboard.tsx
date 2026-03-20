import { useAuth } from '@/contexts/AuthContext';
import { usePortal } from '@/contexts/PortalContext';
import { Stethoscope, Building2, Hospital } from 'lucide-react';

const PORTAL_INFO: Record<string, { icon: any; label: string; color: string }> = {
  doctor: { icon: Stethoscope, label: 'Doctor Portal', color: 'text-emerald-400' },
  'hospital-admin': { icon: Building2, label: 'Hospital Administration', color: 'text-teal-400' },
  'hospital-mgmt': { icon: Hospital, label: 'Hospital Management', color: 'text-cyan-400' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { activePortal } = usePortal();
  const info = activePortal ? PORTAL_INFO[activePortal] : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {info && <info.icon className={`h-8 w-8 ${info.color}`} />}
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-400 text-sm">{info?.label} Dashboard</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm">Dashboard Card {i}</p>
            <p className="text-2xl font-bold text-white mt-2">--</p>
          </div>
        ))}
      </div>
      <div className="bg-card rounded-xl border border-border p-8 text-center">
        <p className="text-muted-foreground">
          This is the unified dashboard for <span className="text-primary font-medium">{info?.label}</span>.
          The full portal-specific pages will be integrated here.
        </p>
      </div>
    </div>
  );
}
