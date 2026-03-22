import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePortal } from './PortalContext';
import { useAuth } from './AuthContext';
import axios from 'axios';

const SA_API = import.meta.env.VITE_SUPER_ADMIN_API_URL || 'http://localhost:3005/api/v1';

export interface MenuItem {
  label: string;
  icon?: string;
  path: string;
  badge?: number;
  children?: MenuItem[];
}

interface MenuContextType {
  menuItems: MenuItem[];
  bottomItems: MenuItem[];
  isLoading: boolean;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

// Doctor Portal static fallback menus
const DOCTOR_MENUS: MenuItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/doctor' },
  { label: 'Patient Cases', icon: 'Users', path: '/doctor/cases' },
  { label: 'Treatment Plans', icon: 'ClipboardList', path: '/doctor/treatments' },
  { label: 'Patient Records', icon: 'FileText', path: '/doctor/records' },
  { label: 'Messages', icon: 'MessageSquare', path: '/doctor/messages' },
  { label: 'Schedule', icon: 'Calendar', path: '/doctor/schedule' },
  { label: 'Notifications', icon: 'Bell', path: '/doctor/notifications' },
];
const DOCTOR_BOTTOM: MenuItem[] = [
  { label: 'Credentials', icon: 'Award', path: '/doctor/credentials' },
  { label: 'Settings', icon: 'Settings', path: '/doctor/settings' },
];

// Hospital Admin static fallback menus
const HOSPITAL_MENUS: MenuItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/hospital' },
  { label: 'Patients', icon: 'Users', path: '/hospital/patients' },
  { label: 'Doctors', icon: 'Stethoscope', path: '/hospital/doctors' },
  { label: 'Treatments', icon: 'ClipboardList', path: '/hospital/treatments' },
  { label: 'Records', icon: 'FileText', path: '/hospital/records' },
  { label: 'Billing', icon: 'CreditCard', path: '/hospital/billing' },
  { label: 'Compliance', icon: 'Shield', path: '/hospital/compliance' },
  { label: 'Analytics', icon: 'BarChart3', path: '/hospital/analytics' },
];
const HOSPITAL_BOTTOM: MenuItem[] = [
  { label: 'Settings', icon: 'Settings', path: '/hospital/settings' },
  { label: 'Help', icon: 'HelpCircle', path: '/hospital/settings/help' },
];

// Hospital Management static menus (no dynamic backend)
const MGMT_MENUS: MenuItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/management' },
  { label: 'Patients', icon: 'Users', path: '/management/patients' },
  { label: 'Appointments', icon: 'Calendar', path: '/management/appointments' },
  { label: 'OPD', icon: 'Stethoscope', path: '/management/opd' },
  { label: 'IPD', icon: 'BedDouble', path: '/management/ipd' },
  { label: 'Emergency', icon: 'Siren', path: '/management/emergency' },
  { label: 'Operation Theatre', icon: 'Scissors', path: '/management/ot' },
  { label: 'Laboratory', icon: 'FlaskConical', path: '/management/lab' },
  { label: 'Radiology', icon: 'ScanLine', path: '/management/radiology' },
  { label: 'Pharmacy', icon: 'Pill', path: '/management/pharmacy' },
  { label: 'Billing', icon: 'Receipt', path: '/management/billing' },
  { label: 'Inventory', icon: 'Package', path: '/management/inventory' },
  { label: 'Reports', icon: 'FileBarChart', path: '/management/reports' },
];
const MGMT_BOTTOM: MenuItem[] = [
  { label: 'Settings', icon: 'Settings', path: '/management/settings' },
];

// Patient Portal static menus
const PATIENT_MENUS: MenuItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/patient' },
  { label: 'Health Wallet', icon: 'FolderHeart', path: '/patient/health-wallet' },
  { label: 'Find Care', icon: 'Search', path: '/patient/find-care' },
  { label: 'My Treatments', icon: 'ClipboardList', path: '/patient/treatments' },
  { label: 'Messages', icon: 'MessageSquare', path: '/patient/messages' },
  { label: 'Billing', icon: 'CreditCard', path: '/patient/billing' },
  { label: 'Follow-up Care', icon: 'Heart', path: '/patient/follow-up' },
  { label: 'Notifications', icon: 'Bell', path: '/patient/notifications' },
];
const PATIENT_BOTTOM: MenuItem[] = [
  { label: 'Profile', icon: 'User', path: '/patient/profile' },
  { label: 'Settings', icon: 'Settings', path: '/patient/settings' },
  { label: 'Help', icon: 'HelpCircle', path: '/patient/help' },
];

const BOTTOM_KW = ['profile', 'settings', 'help', 'support', 'credential'];

// Map Super Admin menu paths → actual unified portal routes
const PATH_MAP: Record<string, Record<string, string>> = {
  '/doctor': {
    '/dashboard': '/doctor',
    '/patient_cases': '/doctor/cases',
    '/treatment_plans': '/doctor/treatments',
    '/patient_records': '/doctor/records',
    '/communication': '/doctor/messages',
    '/shedule': '/doctor/schedule',
    '/schedule': '/doctor/schedule',
    '/credentials': '/doctor/credentials',
    '/notifications': '/doctor/notifications',
    '/settings': '/doctor/settings',
  },
  '/hospital': {
    '/dashboard': '/hospital',
    '/patients': '/hospital/patients',
    '/doctors': '/hospital/doctors',
    '/treatments': '/hospital/treatments',
    '/records': '/hospital/records',
    '/billing': '/hospital/billing',
    '/compliance': '/hospital/compliance',
    '/analytics': '/hospital/analytics',
    '/settings': '/hospital/settings',
  },
};

function mapPath(rawPath: string, prefix: string): string {
  const map = PATH_MAP[prefix];
  if (map && map[rawPath]) return map[rawPath];
  // Default: prefix + rawPath
  return `${prefix}${rawPath.startsWith('/') ? '' : '/'}${rawPath}`;
}

function flattenMenus(obj: any, prefix: string): MenuItem[] {
  if (!obj || typeof obj !== 'object') return [];
  return Object.values(obj).filter((v: any) => v?.label).map((item: any) => ({
    label: item.label,
    icon: item.icon,
    path: item.path ? mapPath(item.path, prefix) : prefix,
    badge: item.badge,
    children: item.children ? flattenMenus(item.children, prefix) : undefined,
  }));
}

export function MenuProvider({ children }: { children: ReactNode }) {
  const { activePortal } = usePortal();
  const { isAuthenticated } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [bottomItems, setBottomItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !activePortal) { setMenuItems([]); setBottomItems([]); return; }

    const fetch = async () => {
      setIsLoading(true);
      try {
        if (activePortal === 'hospital-mgmt') {
          setMenuItems(MGMT_MENUS);
          setBottomItems(MGMT_BOTTOM);
        } else if (activePortal === 'patient') {
          setMenuItems(PATIENT_MENUS);
          setBottomItems(PATIENT_BOTTOM);
        } else {
          const key = activePortal === 'doctor' ? 'doctor' : 'hospital-admin';
          const prefix = activePortal === 'doctor' ? '/doctor' : '/hospital';
          const fallbackMain = activePortal === 'doctor' ? DOCTOR_MENUS : HOSPITAL_MENUS;
          const fallbackBottom = activePortal === 'doctor' ? DOCTOR_BOTTOM : HOSPITAL_BOTTOM;

          try {
            const res = await axios.get(`${SA_API}/menus/active/${key}`);
            const structure = res.data?.data || res.data?.menuStructure || null;
            if (structure && typeof structure === 'object' && Object.keys(structure).length > 0) {
              const all = flattenMenus(structure, prefix);
              const main = all.filter(i => !BOTTOM_KW.some(k => i.label.toLowerCase().includes(k)));
              const bottom = all.filter(i => BOTTOM_KW.some(k => i.label.toLowerCase().includes(k)));
              setMenuItems(main.length > 0 ? main : fallbackMain);
              setBottomItems(bottom.length > 0 ? bottom : fallbackBottom);
            } else {
              // API returned null/empty — use static fallback
              setMenuItems(fallbackMain);
              setBottomItems(fallbackBottom);
            }
          } catch {
            // API failed — use static fallback
            setMenuItems(fallbackMain);
            setBottomItems(fallbackBottom);
          }
        }
      } catch { setMenuItems([]); setBottomItems([]); }
      setIsLoading(false);
    };

    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [activePortal, isAuthenticated]);

  return (
    <MenuContext.Provider value={{ menuItems, bottomItems, isLoading }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used within MenuProvider');
  return ctx;
}
