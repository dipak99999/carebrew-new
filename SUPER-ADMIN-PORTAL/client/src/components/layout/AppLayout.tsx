import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
  LayoutDashboard,
  Users,
  Building2,
  Stethoscope,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Settings2,
  Sun,
  Moon,
  UserCog,
  ClipboardList,
  Blocks,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'User Management', href: '/user-management', icon: UserCog },
  { name: 'Hospital Onboarding', href: '/hospital-onboarding', icon: ClipboardList },
  { name: 'Blockchain', href: '/blockchain', icon: Blocks },
  { name: 'Billing & Revenue', href: '/billing', icon: CreditCard },
  { name: 'System Configuration', href: '/system-configuration', icon: Settings2 },
  { name: 'Compliance & Security', href: '/compliance', icon: ShieldCheck },
  { name: 'Patients', href: '/patients', icon: Users },
  { name: 'Providers', href: '/providers', icon: Building2 },
  { name: 'Treatments', href: '/treatments', icon: Stethoscope },
  { name: 'Content', href: '/content', icon: FileText },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const sidebarClasses = `fixed inset-y-0 left-0 z-50 w-64 transform bg-[#0a1a0f] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
  }`;

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-[#0a1a0f]">
      <div className={sidebarClasses}>
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between px-4">
            <h1 className="text-xl font-bold text-white">CareBrew Admin</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-white lg:hidden"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors ${
                  location.pathname.startsWith(item.href)
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-300 hover:bg-[#122a1a] hover:text-white'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Theme Toggle */}
          <div className="px-4 py-3 border-t border-emerald-900/50">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#122a1a] hover:bg-emerald-900/50 transition-colors"
            >
              <span className="text-sm text-gray-300">
                {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </span>
              <div className="relative w-12 h-6 rounded-full bg-[#0f2518] transition-colors">
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 flex items-center justify-center ${
                    theme === 'dark'
                      ? 'left-7 bg-emerald-500'
                      : 'left-1 bg-yellow-400'
                  }`}
                >
                  {theme === 'dark' ? (
                    <Moon className="w-2.5 h-2.5 text-white" />
                  ) : (
                    <Sun className="w-2.5 h-2.5 text-yellow-900" />
                  )}
                </div>
              </div>
            </button>
          </div>

          <div className="border-t border-emerald-900/50 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-semibold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-white">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-400">{user?.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-white"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="bg-white dark:bg-[#0f2518] shadow-sm dark:shadow-emerald-900/20">
          <div className="flex h-16 items-center justify-between px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex-1 lg:ml-0">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {navigation.find((item) => location.pathname.startsWith(item.href))?.name || 'Dashboard'}
              </h2>
            </div>
            {/* Header Theme Toggle for Mobile */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-emerald-900/30 hover:bg-gray-200 dark:hover:bg-emerald-900/50 transition-colors lg:hidden"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-gray-100 dark:bg-[#0a1a0f]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
