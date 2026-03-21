import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePortal } from '@/contexts/PortalContext';
import { Stethoscope, Building2, Hospital, ArrowRight, Shield, LogOut, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PortalType } from '@/contexts/AuthContext';

const PORTALS: { id: PortalType; label: string; desc: string; icon: any; route: string; bgColor: string; textColor: string; accessKey: 'hasDoctorAccess' | 'hasHospitalAccess' | 'hasPatientAccess' }[] = [
  { id: 'doctor', label: 'Doctor Portal', desc: 'Manage patient cases, treatment plans, records, and credentials', icon: Stethoscope, route: '/doctor', bgColor: 'bg-emerald-500/10', textColor: 'text-emerald-400', accessKey: 'hasDoctorAccess' },
  { id: 'hospital-admin', label: 'Hospital Administration', desc: 'Staff management, billing, compliance, analytics, and provider network', icon: Building2, route: '/hospital', bgColor: 'bg-teal-500/10', textColor: 'text-teal-400', accessKey: 'hasHospitalAccess' },
  { id: 'hospital-mgmt', label: 'Hospital Management', desc: 'OPD, IPD, emergency, pharmacy, laboratory, radiology, and operations', icon: Hospital, route: '/management', bgColor: 'bg-cyan-500/10', textColor: 'text-cyan-400', accessKey: 'hasHospitalAccess' },
  { id: 'patient', label: 'Patient Portal', desc: 'Health wallet, find care, treatments, billing, follow-up, and messaging', icon: Heart, route: '/patient', bgColor: 'bg-rose-500/10', textColor: 'text-rose-400', accessKey: 'hasPatientAccess' },
];

export default function PortalSelector() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { activePortal, setActivePortal, availablePortals } = usePortal();

  useEffect(() => {
    if (activePortal) {
      const c = PORTALS.find(p => p.id === activePortal);
      if (c) navigate(c.route, { replace: true });
    }
  }, [activePortal, navigate]);

  useEffect(() => {
    if (availablePortals.length === 1) {
      setActivePortal(availablePortals[0]);
      const c = PORTALS.find(p => p.id === availablePortals[0]);
      if (c) navigate(c.route, { replace: true });
    }
  }, [availablePortals, setActivePortal, navigate]);

  // Show portals based on access flags OR availablePortals array
  const accessible = PORTALS.filter(p =>
    user?.[p.accessKey] === true || (user?.availablePortals || []).includes(p.id)
  );

  return (
    <div className="min-h-screen bg-[#0a0f0d] flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20"><Shield className="h-8 w-8 text-white" /></div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome, {user?.firstName}!</h1>
          <p className="text-gray-400">Select a portal to continue</p>
        </div>

        <div className="grid gap-4">
          {accessible.map(portal => {
            const Icon = portal.icon;
            return (
              <button key={portal.id} onClick={() => { setActivePortal(portal.id); navigate(portal.route); }}
                className="w-full p-6 rounded-2xl border bg-[#111a15]/80 border-[#1a2f23] hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/5 flex items-center gap-5 text-left group transition-all">
                <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0', portal.bgColor)}><Icon className={cn('h-7 w-7', portal.textColor)} /></div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-white group-hover:text-emerald-400 transition-colors">{portal.label}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{portal.desc}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-600 group-hover:text-emerald-400 transition-colors flex-shrink-0" />
              </button>
            );
          })}
        </div>

        {accessible.length === 0 && (
          <div className="text-center p-8 rounded-2xl border border-[#1a2f23] bg-[#111a15]/80">
            <p className="text-gray-400">No portals assigned to your account yet.</p>
            <p className="text-gray-500 text-sm mt-2">Contact the Super Admin to get access to a portal.</p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Button variant="ghost" onClick={logout} className="text-gray-500 hover:text-white hover:bg-[#111a15]"><LogOut className="h-4 w-4 mr-2" />Sign out</Button>
        </div>
      </div>
    </div>
  );
}
