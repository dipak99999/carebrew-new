import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '@/lib/api-client';
import { DashboardStats } from '@/types';
import {
  Users, Building2, Stethoscope, Shield, Activity,
  ArrowRight, CheckCircle, DollarSign,
  FileText, Settings, Award, RefreshCw,
} from 'lucide-react';
import { InviteHospitalModal } from '@/components/modals/InviteHospitalModal';
import { InviteDoctorModal } from '@/components/modals/InviteDoctorModal';
import { toast } from 'sonner';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [specialtiesCount, setSpecialtiesCount] = useState(0);
  const [accreditationsCount, setAccreditationsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showInviteHospital, setShowInviteHospital] = useState(false);
  const [showInviteDoctor, setShowInviteDoctor] = useState(false);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch content counts (these endpoints always work)
      const [specialtiesRes, accreditationsRes] = await Promise.all([
        apiClient.get('/content/specialties').catch(() => ({ data: [] })),
        apiClient.get('/content/accreditations').catch(() => ({ data: [] })),
      ]);

      // After auto-unwrap interceptor, response.data is the actual data array
      const specsData = specialtiesRes.data || [];
      const accsData = accreditationsRes.data || [];
      setSpecialtiesCount(Array.isArray(specsData) ? specsData.length : 0);
      setAccreditationsCount(Array.isArray(accsData) ? accsData.length : 0);

      // Try analytics - may fail if Patient Portal DB not connected
      try {
        const response = await apiClient.get('/analytics/dashboard');
        // Handle wrapped response from TransformInterceptor
        setStats(response.data.data || response.data);
      } catch (error) {
        console.error('Dashboard fetch error:', error);
        toast.error('Failed to load dashboard statistics');
      } finally {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-500 border-r-transparent"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    { label: 'Invite Hospital', desc: 'Onboard a new hospital', icon: Building2, onClick: () => setShowInviteHospital(true), color: 'bg-blue-600 hover:bg-blue-700' },
    { label: 'Invite Doctor', desc: 'Register a medical professional', icon: Stethoscope, onClick: () => setShowInviteDoctor(true), color: 'bg-green-600 hover:bg-green-700' },
    { label: 'Provider Approvals', desc: 'Review pending registrations', icon: CheckCircle, onClick: () => navigate('/providers'), color: 'bg-yellow-600 hover:bg-yellow-700' },
    { label: 'Content Management', desc: 'Manage specialties & accreditations', icon: FileText, onClick: () => navigate('/content'), color: 'bg-purple-600 hover:bg-purple-700' },
    { label: 'System Settings', desc: 'Configure platform settings', icon: Settings, onClick: () => navigate('/settings'), color: 'bg-gray-600 hover:bg-gray-700' },
    { label: 'Security & Audit', desc: 'View audit logs & security', icon: Shield, onClick: () => navigate('/analytics'), color: 'bg-red-600 hover:bg-red-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Overview of your CareBrew platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Patients</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.patients.total || 0}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {stats?.patients.active || 0} active
              </p>
            </div>
            <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/50 p-3">
              <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Providers</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.providers.total || 0}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {stats?.providers.pending || 0} pending
              </p>
            </div>
            <div className="rounded-full bg-teal-100 dark:bg-teal-900/50 p-3">
              <Building2 className="h-6 w-6 text-teal-600 dark:text-teal-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Treatments</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.treatments.total || 0}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {stats?.treatments.completed || 0} completed
              </p>
            </div>
            <div className="rounded-full bg-cyan-100 dark:bg-cyan-900/50 p-3">
              <Stethoscope className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                ${((stats?.revenue.total || 0) / 1000).toFixed(1)}k
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                ${((stats?.revenue.thisMonth || 0) / 1000).toFixed(1)}k this month
              </p>
            </div>
            <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/50 p-3">
              <DollarSign className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
        {stats?.recentActivity && stats.recentActivity.length > 0 ? (
          <div className="space-y-4">
            {stats.recentActivity.slice(0, 5).map((activity: any, index: number) => (
              <div key={index} className="flex items-center justify-between border-b border-gray-100 dark:border-emerald-900/30 pb-3 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{activity.resource}</p>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {new Date(activity.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">No recent activity</p>
        )}
      </div>

      {/* Platform Status */}
      <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Platform Status</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'API Server', status: 'online', port: '3005' },
            { label: 'Client App', status: 'online', port: '8005' },
            { label: 'Database', status: 'online', port: '3306' },
            { label: 'Email Service', status: 'configured', port: 'SMTP' },
          ].map((service, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-emerald-900/20">
              <div className={`w-2.5 h-2.5 rounded-full ${service.status === 'online' ? 'bg-green-500' : 'bg-yellow-500'}`} />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{service.label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Port {service.port}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invitation Modals */}
      {showInviteHospital && (
        <InviteHospitalModal onClose={() => setShowInviteHospital(false)} />
      )}
      {showInviteDoctor && (
        <InviteDoctorModal onClose={() => setShowInviteDoctor(false)} />
      )}
    </div>
  );
}
