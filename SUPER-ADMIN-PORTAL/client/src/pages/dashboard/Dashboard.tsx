import { useEffect, useState } from 'react';
import apiClient from '@/lib/api-client';
import { DashboardStats } from '@/types';
import { Users, Building2, Stethoscope, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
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
    };

    fetchDashboardStats();
  }, []);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Overview of your CareBrew platform</p>
      </div>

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
    </div>
  );
}
