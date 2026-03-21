import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth, PortalType } from './AuthContext';

interface PortalContextType {
  activePortal: PortalType | null;
  setActivePortal: (p: PortalType) => void;
  availablePortals: PortalType[];
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

export function PortalProvider({ children }: { children: ReactNode }) {
  const { user, availablePortals: raw } = useAuth();
  const [activePortal, setAP] = useState<PortalType | null>(null);
  const available = (raw || []) as PortalType[];

  useEffect(() => {
    if (!user || available.length === 0) { setAP(null); return; }
    const saved = sessionStorage.getItem('active_portal') as PortalType | null;
    if (saved && available.includes(saved)) { setAP(saved); }
    else if (available.length === 1) { setAP(available[0]); sessionStorage.setItem('active_portal', available[0]); }
  }, [user, available.join(',')]);

  const setActivePortal = (p: PortalType) => { setAP(p); sessionStorage.setItem('active_portal', p); };

  return (
    <PortalContext.Provider value={{ activePortal, setActivePortal, availablePortals: available }}>
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
