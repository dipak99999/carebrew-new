import { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Building2,
  Stethoscope,
  DollarSign,
  Activity,
  Globe,
  Calendar,
  RefreshCw,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  LineChart,
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface AnalyticsData {
  overview: {
    totalPatients: number;
    totalProviders: number;
    totalTreatments: number;
    totalRevenue: number;
    patientGrowth: number;
    providerGrowth: number;
    treatmentGrowth: number;
    revenueGrowth: number;
  };
  monthlyTrends: Array<{ month: string; patients: number; treatments: number; revenue: number }>;
  topSpecialties: Array<{ name: string; count: number; percentage: number }>;
  topCountries: Array<{ name: string; count: number; percentage: number }>;
  statusDistribution: { pending: number; inProgress: number; completed: number; cancelled: number };
  recentActivity: Array<{ type: string; message: string; time: string }>;
}

const defaultData: AnalyticsData = {
  overview: {
    totalPatients: 12458,
    totalProviders: 342,
    totalTreatments: 8934,
    totalRevenue: 2456000,
    patientGrowth: 12.5,
    providerGrowth: 8.3,
    treatmentGrowth: 15.2,
    revenueGrowth: 22.8,
  },
  monthlyTrends: [
    { month: 'Jan', patients: 850, treatments: 620, revenue: 185000 },
    { month: 'Feb', patients: 920, treatments: 710, revenue: 210000 },
    { month: 'Mar', patients: 1100, treatments: 850, revenue: 245000 },
    { month: 'Apr', patients: 1050, treatments: 780, revenue: 225000 },
    { month: 'May', patients: 1200, treatments: 920, revenue: 278000 },
    { month: 'Jun', patients: 1350, treatments: 1020, revenue: 312000 },
  ],
  topSpecialties: [
    { name: 'Orthopedics', count: 2340, percentage: 26 },
    { name: 'Cardiology', count: 1890, percentage: 21 },
    { name: 'Cosmetic Surgery', count: 1560, percentage: 17 },
    { name: 'Dentistry', count: 1230, percentage: 14 },
    { name: 'Fertility', count: 980, percentage: 11 },
    { name: 'Others', count: 934, percentage: 11 },
  ],
  topCountries: [
    { name: 'India', count: 3200, percentage: 36 },
    { name: 'Thailand', count: 2100, percentage: 24 },
    { name: 'Turkey', count: 1500, percentage: 17 },
    { name: 'Mexico', count: 1200, percentage: 13 },
    { name: 'Others', count: 934, percentage: 10 },
  ],
  statusDistribution: { pending: 1250, inProgress: 2340, completed: 4890, cancelled: 454 },
  recentActivity: [
    { type: 'patient', message: 'New patient registered from USA', time: '2 mins ago' },
    { type: 'treatment', message: 'Treatment completed at Apollo Hospitals', time: '15 mins ago' },
    { type: 'provider', message: 'New hospital approved in Thailand', time: '1 hour ago' },
    { type: 'revenue', message: 'Payment received: $12,500', time: '2 hours ago' },
  ],
};

export function Analytics() {
  const [data, setData] = useState<AnalyticsData>(defaultData);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/analytics/dashboard');
      if (response.data && response.data.overview) {
        setData(response.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Keep using default/mock data on error
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount}`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const StatCard = ({ title, value, growth, icon: Icon, color }: { title: string; value: string; growth: number; icon: any; color: string }) => {
    const isPositive = growth >= 0;
    return (
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6 hover:shadow-lg transition-all">
        <div className="flex items-center justify-between">
          <div className={`w-12 h-12 rounded-xl bg-${color}-100 dark:bg-${color}-900/30 flex items-center justify-center`}>
            <Icon className={`h-6 w-6 text-${color}-600 dark:text-${color}-400`} />
          </div>
          <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
            {Math.abs(growth)}%
          </div>
        </div>
        <div className="mt-4">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{title}</p>
        </div>
      </div>
    );
  };

  const ProgressBar = ({ label, value, percentage, color }: { label: string; value: number; percentage: number; color: string }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">{formatNumber(value)} ({percentage}%)</span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-emerald-900/30 rounded-full overflow-hidden">
        <div
          className={`h-full bg-${color}-500 rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-emerald-600" />
            Analytics Dashboard
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Platform performance metrics and insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-[#0f2518] border border-gray-300 dark:border-emerald-900/50 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#0f2518] border border-gray-300 dark:border-emerald-900/50 rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/30 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors">
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Patients" value={formatNumber(data.overview.totalPatients)} growth={data.overview.patientGrowth} icon={Users} color="blue" />
        <StatCard title="Total Providers" value={formatNumber(data.overview.totalProviders)} growth={data.overview.providerGrowth} icon={Building2} color="purple" />
        <StatCard title="Total Treatments" value={formatNumber(data.overview.totalTreatments)} growth={data.overview.treatmentGrowth} icon={Stethoscope} color="emerald" />
        <StatCard title="Total Revenue" value={formatCurrency(data.overview.totalRevenue)} growth={data.overview.revenueGrowth} icon={DollarSign} color="yellow" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends Chart */}
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Trends</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Patient registrations & treatments</p>
            </div>
            <LineChart className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {data.monthlyTrends.map((month, idx) => (
              <div key={month.month} className="flex items-center gap-4">
                <span className="w-12 text-sm font-medium text-gray-600 dark:text-gray-400">{month.month}</span>
                <div className="flex-1 flex gap-2">
                  <div className="flex-1">
                    <div className="h-6 bg-blue-100 dark:bg-blue-900/30 rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-lg flex items-center justify-end pr-2"
                        style={{ width: `${(month.patients / 1400) * 100}%` }}
                      >
                        <span className="text-xs font-medium text-white">{month.patients}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="h-6 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-lg flex items-center justify-end pr-2"
                        style={{ width: `${(month.treatments / 1100) * 100}%` }}
                      >
                        <span className="text-xs font-medium text-white">{month.treatments}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-gray-200 dark:border-emerald-900/30">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Patients</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Treatments</span>
            </div>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Treatment Status</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Distribution by status</p>
            </div>
            <PieChart className="h-5 w-5 text-gray-400" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{formatNumber(data.statusDistribution.pending)}</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-1">Pending</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{formatNumber(data.statusDistribution.inProgress)}</p>
              <p className="text-sm text-blue-700 dark:text-blue-500 mt-1">In Progress</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{formatNumber(data.statusDistribution.completed)}</p>
              <p className="text-sm text-green-700 dark:text-green-500 mt-1">Completed</p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{formatNumber(data.statusDistribution.cancelled)}</p>
              <p className="text-sm text-red-700 dark:text-red-500 mt-1">Cancelled</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Specialties */}
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Specialties</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">By treatment volume</p>
            </div>
            <Stethoscope className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {data.topSpecialties.map((specialty, idx) => (
              <ProgressBar
                key={specialty.name}
                label={specialty.name}
                value={specialty.count}
                percentage={specialty.percentage}
                color={['emerald', 'blue', 'purple', 'yellow', 'pink', 'gray'][idx]}
              />
            ))}
          </div>
        </div>

        {/* Top Countries */}
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Destinations</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">By patient volume</p>
            </div>
            <Globe className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {data.topCountries.map((country, idx) => (
              <ProgressBar
                key={country.name}
                label={country.name}
                value={country.count}
                percentage={country.percentage}
                color={['blue', 'emerald', 'purple', 'yellow', 'gray'][idx]}
              />
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Latest platform events</p>
            </div>
            <Activity className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {data.recentActivity.map((activity, idx) => {
              const icons: Record<string, any> = {
                patient: Users,
                treatment: Stethoscope,
                provider: Building2,
                revenue: DollarSign,
              };
              const colors: Record<string, string> = {
                patient: 'blue',
                treatment: 'emerald',
                provider: 'purple',
                revenue: 'yellow',
              };
              const Icon = icons[activity.type] || Activity;
              const color = colors[activity.type] || 'gray';
              return (
                <div key={idx} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-${color}-100 dark:bg-${color}-900/30 flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`h-4 w-4 text-${color}-600 dark:text-${color}-400`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white truncate">{activity.message}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
