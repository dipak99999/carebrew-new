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

// Doctor Portal static fallback menus (order matches standalone Doctor Portal)
const DOCTOR_MENUS: MenuItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/doctor' },
  { label: 'Patient Cases', icon: 'Users', path: '/doctor/cases' },
  { label: 'Treatment Plans', icon: 'ClipboardList', path: '/doctor/treatments' },
  { label: 'Patient Records', icon: 'FileText', path: '/doctor/records' },
  { label: 'Communication', icon: 'MessageSquare', path: '/doctor/messages' },
  { label: 'Schedule', icon: 'Calendar', path: '/doctor/schedule' },
];
const DOCTOR_BOTTOM: MenuItem[] = [
  { label: 'Credentials', icon: 'Award', path: '/doctor/credentials' },
  { label: 'Settings', icon: 'Settings', path: '/doctor/settings' },
];

// Hospital Admin static fallback menus - Order matches Super Admin sequence EXACTLY
const HOSPITAL_MENUS: MenuItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/hospital' },
  {
    label: 'Doctor Management',
    icon: 'Stethoscope',
    path: '/hospital/doctors',
    children: [
      { label: 'Doctor Directory', icon: 'Users', path: '/hospital/doctors' },
      { label: 'Add Doctor', icon: 'UserPlus', path: '/hospital/doctors/add' },
    ]
  },
  {
    label: 'Patients Management',
    icon: 'Users',
    path: '/hospital/patients',
    children: [
      { label: 'All Patients', icon: 'Users', path: '/hospital/patients' },
      { label: 'New Inquiries', icon: 'UserPlus', path: '/hospital/patients/inquiries' },
      { label: 'Active Admissions', icon: 'Activity', path: '/hospital/patients/admissions' },
    ]
  },
  { label: 'Settings', icon: 'Settings', path: '/hospital/settings' },
  {
    label: 'Analytics',
    icon: 'BarChart3',
    path: '/hospital/analytics',
    children: [
      { label: 'Patient Analytics', icon: 'Users', path: '/hospital/analytics' },
      { label: 'Conversion Funnel', icon: 'TrendingUp', path: '/hospital/analytics/funnel' },
      { label: 'Revenue Analytics', icon: 'DollarSign', path: '/hospital/analytics/revenue' },
      { label: 'Satisfaction Scores', icon: 'Star', path: '/hospital/analytics/satisfaction' },
    ]
  },
  {
    label: 'Compliance & Credentials',
    icon: 'ShieldCheck',
    path: '/hospital/compliance',
    children: [
      { label: 'Hospital Credentials', icon: 'Shield', path: '/hospital/compliance' },
      { label: 'Verification Status', icon: 'CheckCircle', path: '/hospital/compliance/verification' },
      { label: 'Compliance Checklist', icon: 'ClipboardList', path: '/hospital/compliance/checklist' },
      { label: 'Audit Reports', icon: 'FileText', path: '/hospital/compliance/audit' },
    ]
  },
  {
    label: 'Treatment Management',
    icon: 'ClipboardList',
    path: '/hospital/treatments',
    children: [
      { label: 'Treatment Proposals', icon: 'FileText', path: '/hospital/treatments' },
      { label: 'Approval Pipeline', icon: 'Activity', path: '/hospital/treatments/pipeline' },
      { label: 'Cost Configuration', icon: 'DollarSign', path: '/hospital/treatments/costs' },
    ]
  },
  {
    label: 'Medical Records',
    icon: 'FolderOpen',
    path: '/hospital/records',
    children: [
      { label: 'Record Requests', icon: 'FileText', path: '/hospital/records' },
      { label: 'Upload Records', icon: 'Upload', path: '/hospital/records/upload' },
      { label: 'FHIR Integration', icon: 'Database', path: '/hospital/records/fhir' },
      { label: 'Audit Trail', icon: 'Eye', path: '/hospital/records/audit' },
    ]
  },
  {
    label: 'Billing & Finance',
    icon: 'Receipt',
    path: '/hospital/billing',
    children: [
      { label: 'Invoices', icon: 'Receipt', path: '/hospital/billing' },
      { label: 'Payment Tracking', icon: 'CreditCard', path: '/hospital/billing/payments' },
      { label: 'Insurance Claims', icon: 'ClipboardCheck', path: '/hospital/billing/insurance' },
      { label: 'Revenue Reports', icon: 'FileBarChart', path: '/hospital/billing/reports' },
    ]
  },
];
const HOSPITAL_BOTTOM: MenuItem[] = [
  { label: 'Help Center', icon: 'HelpCircle', path: '/hospital/settings/help' },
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

// Keywords to identify bottom menu items (removed 'credential' to avoid matching 'Compliance & Credentials')
const BOTTOM_KW = ['settings', 'profile', 'help', 'support'];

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
    // Dashboard
    '/dashboard': '/hospital',
    // Doctors (both old and new path formats)
    '/doctor': '/hospital/doctors',
    '/doctor_management': '/hospital/doctors',
    '/doctor/directory': '/hospital/doctors',
    '/doctor_management': '/hospital/doctors',
    '/doctors/add_doctors': '/hospital/doctors/add',
    '/doctors/credentials': '/hospital/compliance',
    // Patients (both old and new path formats)
    '/patients': '/hospital/patients',
    '/patient_management': '/hospital/patients',
    '/patients/all_patients': '/hospital/patients',
    '/patients/new_inqueries': '/hospital/patients/inquiries',
    '/patients/active_admission': '/hospital/patients/admissions',
    // Treatments (both old and new path formats)
    '/treatment': '/hospital/treatments',
    '/treatment_management': '/hospital/treatments',
    '/treatment/proposals': '/hospital/treatments',
    '/treatment/pipline': '/hospital/treatments/pipeline',
    '/treatment/pipeline': '/hospital/treatments/pipeline',
    '/treatment/templates': '/hospital/treatments/costs',
    '/treatment/cost_config': '/hospital/treatments/costs',
    // Medical Records
    '/medical_records': '/hospital/records',
    '/medical_records/requests': '/hospital/records',
    '/medical_records/upload': '/hospital/records/upload',
    '/medical_records/audit_trial': '/hospital/records/audit',
    '/medical_records/fhir_integration': '/hospital/records/fhir',
    // Other
    '/billing': '/hospital/billing',
    '/compliance': '/hospital/compliance',
    '/compliance_and_credentials': '/hospital/compliance',
    'compliance_and_credentials': '/hospital/compliance',
    '/analytics': '/hospital/analytics',
    '/settings': '/hospital/settings',
  },
  '/patient': {
    '/home': '/patient',
    '/health_wallet': '/patient/health-wallet',
    '/find_care': '/patient/find-care',
    '/my_treatment': '/patient/treatments',
    '/message': '/patient/messages',
    '/billing': '/patient/billing',
    '/follow_up_care': '/patient/follow-up',
    '/follow-up_care': '/patient/follow-up',
    '/profile': '/patient/profile',
    '/setting': '/patient/settings',
    '/notifications': '/patient/notifications',
  },
};

function mapPath(rawPath: string, prefix: string): string {
  const map = PATH_MAP[prefix];
  // Normalize path: ensure it starts with /
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

  // Check exact match first
  if (map && map[normalizedPath]) return map[normalizedPath];

  // Check without leading slash
  if (map && map[rawPath]) return map[rawPath];

  // Default: prefix + rawPath
  return `${prefix}${rawPath.startsWith('/') ? '' : '/'}${rawPath}`;
}

function flattenMenus(obj: any, prefix: string): MenuItem[] {
  if (!obj || typeof obj !== 'object') return [];
  // Use Object.entries to preserve insertion order (important for menu ordering)
  return Object.entries(obj)
    .filter(([_, v]: [string, any]) => v?.label)
    .map(([_key, item]: [string, any]) => ({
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
        // Map internal portal type → Super Admin DB portal name + route prefix + fallbacks
        const portalConfig: Record<string, { apiKey: string; prefix: string; fallbackMain: MenuItem[]; fallbackBottom: MenuItem[] }> = {
          'doctor': { apiKey: 'doctor', prefix: '/doctor', fallbackMain: DOCTOR_MENUS, fallbackBottom: DOCTOR_BOTTOM },
          'hospital-admin': { apiKey: 'Hospital Admin', prefix: '/hospital', fallbackMain: HOSPITAL_MENUS, fallbackBottom: HOSPITAL_BOTTOM },
          'hospital-mgmt': { apiKey: '', prefix: '/management', fallbackMain: MGMT_MENUS, fallbackBottom: MGMT_BOTTOM },
          'patient': { apiKey: 'Patient', prefix: '/patient', fallbackMain: PATIENT_MENUS, fallbackBottom: PATIENT_BOTTOM },
        };

        const config = portalConfig[activePortal];
        if (!config) { setMenuItems([]); setBottomItems([]); setIsLoading(false); return; }

        // Static-only portals (no dynamic API)
        if (!config.apiKey) {
          setMenuItems(config.fallbackMain);
          setBottomItems(config.fallbackBottom);
        } else {
          const { apiKey, prefix, fallbackMain, fallbackBottom } = config;

          try {
            const res = await axios.get(`${SA_API}/menus/active/${encodeURIComponent(apiKey)}`);
            const structure = res.data?.data || res.data?.menuStructure || null;
            console.log('[MenuContext] API Response for', apiKey, ':', structure);
            console.log('[MenuContext] Object.keys order:', structure ? Object.keys(structure) : 'null');

            if (structure && typeof structure === 'object' && Object.keys(structure).length > 0) {
              const all = flattenMenus(structure, prefix);
              console.log('[MenuContext] Flattened menus:', all.map(m => m.label));

              // For Hospital Admin and Patient portals, use ALL items from API in main menu
              // Super Admin controls the complete menu structure, no need to filter
              if (activePortal === 'hospital-admin' || activePortal === 'patient') {
                setMenuItems(all.length > 0 ? all : fallbackMain);
                setBottomItems([]); // No bottom menu for these portals when using API
                console.log('[MenuContext] Using all items from API (no filtering)');
              } else {
                // For other portals, keep the keyword-based filtering
                const main = all.filter(i => !BOTTOM_KW.some(k => i.label.toLowerCase().includes(k)));
                const bottom = all.filter(i => BOTTOM_KW.some(k => i.label.toLowerCase().includes(k)));

                console.log('[MenuContext] Main menu items:', main.map(m => m.label));
                console.log('[MenuContext] Bottom menu items:', bottom.map(m => m.label));

                setMenuItems(main.length > 0 ? main : fallbackMain);
                setBottomItems(bottom.length > 0 ? bottom : fallbackBottom);
              }
            } else {
              // API returned null/empty — use static fallback
              console.log('[MenuContext] Using fallback - API returned null/empty');
              setMenuItems(fallbackMain);
              setBottomItems(fallbackBottom);
            }
          } catch (err) {
            // API failed — use static fallback
            console.error('[MenuContext] API failed, using fallback:', err);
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
