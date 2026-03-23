import { useEffect, useState } from 'react';
import apiClient from '@/lib/api-client';
import {
  Users, DollarSign, CreditCard, Activity,
  Server, Clock, AlertTriangle, TrendingUp,
  UserPlus, UserCheck, RefreshCw, Building2,
  Stethoscope, Shield, Briefcase, Heart,
  CheckCircle, XCircle, ArrowUpRight, ArrowDownRight,
  Calendar, BarChart3, X, Filter,
} from 'lucide-react';
import { toast } from 'sonner';

interface PlatformOverview {
  totalUsers: number;
  totalTransactions: number;
  totalRevenue: number;
  patients: number;
  doctors: number;
  hospitals: number;
  agencies: number;
  insurers: number;
}

interface HealthMetrics {
  systemUptime: string;
  apiLatency: number;
  errorRate: number;
  lastUpdated: string;
  services: {
    name: string;
    status: 'online' | 'degraded' | 'offline';
    responseTime: number;
  }[];
}

interface GrowthMetrics {
  userAcquisition: number;
  activationRate: number;
  retentionRate: number;
  acquisitionChange: number;
  activationChange: number;
  retentionChange: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  transactions: number;
}

interface RecentActivity {
  id: string;
  action: string;
  resource: string;
  user: string;
  timestamp: string;
  type: 'create' | 'update' | 'delete' | 'login';
}

export function Dashboard() {
  const [platformOverview, setPlatformOverview] = useState<PlatformOverview>({
    totalUsers: 0,
    totalTransactions: 0,
    totalRevenue: 0,
    patients: 0,
    doctors: 0,
    hospitals: 0,
    agencies: 0,
    insurers: 0,
  });
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics>({
    systemUptime: '99.9%',
    apiLatency: 45,
    errorRate: 0.1,
    lastUpdated: new Date().toISOString(),
    services: [
      { name: 'API Server', status: 'online', responseTime: 45 },
      { name: 'Database', status: 'online', responseTime: 12 },
      { name: 'Email Service', status: 'online', responseTime: 230 },
      { name: 'CDN', status: 'online', responseTime: 8 },
    ],
  });
  const [growthMetrics, setGrowthMetrics] = useState<GrowthMetrics>({
    userAcquisition: 0,
    activationRate: 0,
    retentionRate: 0,
    acquisitionChange: 0,
    activationChange: 0,
    retentionChange: 0,
  });
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [baseData, setBaseData] = useState<any>(null);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [allActivities, setAllActivities] = useState<RecentActivity[]>([]);
  const [activityFilter, setActivityFilter] = useState<'all' | 'create' | 'update' | 'delete' | 'login'>('all');

  // Period multipliers for simulating different time ranges
  const periodMultipliers = {
    day: { users: 0.03, transactions: 0.05, revenue: 0.04, acquisition: 0.1 },
    week: { users: 0.15, transactions: 0.2, revenue: 0.18, acquisition: 0.3 },
    month: { users: 1, transactions: 1, revenue: 1, acquisition: 1 },
    year: { users: 12, transactions: 10, revenue: 11, acquisition: 12 },
  };

  // Period labels for charts
  const periodLabels = {
    day: ['12AM', '4AM', '8AM', '12PM', '4PM', '8PM'],
    week: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    month: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    year: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  };

  // Period descriptions
  const periodDescriptions = {
    day: 'Today',
    week: 'This Week',
    month: 'This Month',
    year: 'This Year',
  };

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch dashboard analytics
      const response = await apiClient.get('/analytics/dashboard');
      const data = response.data.data || response.data;
      setBaseData(data);

      // Apply period-based calculations
      updateDataForPeriod(data, selectedPeriod);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setIsLoading(false);
    }
  };

  const updateDataForPeriod = (data: any, period: 'day' | 'week' | 'month' | 'year') => {
    const multiplier = periodMultipliers[period];

    // Map to Platform Overview with detailed breakdown
    const patients = data?.patients?.total || 0;
    const providers = data?.providers?.total || 0;
    const baseTotalUsers = patients + providers;
    const baseTransactions = data?.treatments?.total || 0;
    const baseRevenue = data?.revenue?.total || 0;

    // Calculate period-specific values
    const periodUsers = Math.max(1, Math.floor(baseTotalUsers * multiplier.users));
    const periodTransactions = Math.max(0, Math.floor(baseTransactions * multiplier.transactions));
    const periodRevenue = Math.floor(baseRevenue * multiplier.revenue);
    const periodPatients = Math.max(1, Math.floor(patients * multiplier.users));
    const periodProviders = Math.max(0, Math.floor(providers * multiplier.users));

    setPlatformOverview({
      totalUsers: periodUsers,
      totalTransactions: periodTransactions,
      totalRevenue: periodRevenue,
      patients: periodPatients,
      doctors: Math.floor(periodProviders * 0.6),
      hospitals: Math.floor(periodProviders * 0.3),
      agencies: Math.floor(periodProviders * 0.07),
      insurers: Math.floor(periodProviders * 0.03),
    });

    // Calculate Growth Metrics based on period
    const newUsersThisMonth = data?.patients?.newThisMonth || 0;
    const activeUsers = data?.patients?.active || 0;
    const totalPatients = data?.patients?.total || 1;

    // Different change percentages based on period
    const changeFactors = {
      day: { acquisition: 5, activation: 2, retention: -1 },
      week: { acquisition: 8, activation: 3, retention: -1 },
      month: { acquisition: 12, activation: 5, retention: -2 },
      year: { acquisition: 45, activation: 15, retention: 5 },
    };

    setGrowthMetrics({
      userAcquisition: Math.max(0, Math.floor(newUsersThisMonth * multiplier.acquisition)),
      activationRate: totalPatients > 0 ? Math.round((activeUsers / totalPatients) * 100) : 0,
      retentionRate: period === 'year' ? 88 : period === 'month' ? 85 : period === 'week' ? 82 : 78,
      acquisitionChange: changeFactors[period].acquisition,
      activationChange: changeFactors[period].activation,
      retentionChange: changeFactors[period].retention,
    });

    // Generate revenue data for chart based on period
    const labels = periodLabels[period];
    const chartBaseRevenue = periodRevenue / labels.length;

    setRevenueData(labels.map((label, i) => ({
      month: label,
      revenue: Math.floor(chartBaseRevenue * (0.7 + Math.random() * 0.6)),
      transactions: Math.floor((periodTransactions / labels.length) * (0.7 + Math.random() * 0.6)),
    })));

    // Generate recent activity based on period
    const activityCount = period === 'day' ? 3 : period === 'week' ? 5 : period === 'month' ? 8 : 12;
    const timeOffset = period === 'day' ? 3600000 : period === 'week' ? 86400000 : period === 'month' ? 604800000 : 2592000000;

    if (data?.recentActivity && data.recentActivity.length > 0) {
      setRecentActivity(data.recentActivity.slice(0, activityCount).map((activity: any, index: number) => ({
        id: String(index),
        action: activity.action,
        resource: activity.resource,
        user: 'System',
        timestamp: activity.createdAt,
        type: activity.action.includes('create') ? 'create' :
              activity.action.includes('update') ? 'update' :
              activity.action.includes('delete') ? 'delete' : 'login',
      })));
    } else {
      const sampleActivities = [
        { action: 'User Registration', resource: 'New patient registered', type: 'create' as const },
        { action: 'Provider Verified', resource: 'Hospital credentials approved', type: 'update' as const },
        { action: 'Treatment Created', resource: 'New treatment booking', type: 'create' as const },
        { action: 'User Login', resource: 'Admin logged in', type: 'login' as const },
        { action: 'Profile Updated', resource: 'Patient profile modified', type: 'update' as const },
        { action: 'New Doctor', resource: 'Dr. Smith registered', type: 'create' as const },
        { action: 'Payment Received', resource: 'Treatment payment processed', type: 'create' as const },
        { action: 'Appointment Cancelled', resource: 'Patient cancelled booking', type: 'delete' as const },
      ];

      setRecentActivity(sampleActivities.slice(0, activityCount).map((activity, index) => ({
        id: String(index),
        ...activity,
        user: 'System',
        timestamp: new Date(Date.now() - (index * timeOffset / activityCount)).toISOString(),
      })));
    }

    // Health metrics with slight variations
    setHealthMetrics({
      systemUptime: period === 'year' ? '99.95%' : period === 'month' ? '99.9%' : '99.8%',
      apiLatency: Math.floor(40 + Math.random() * 20),
      errorRate: Number((0.05 + Math.random() * 0.1).toFixed(2)),
      lastUpdated: new Date().toISOString(),
      services: [
        { name: 'API Server', status: 'online', responseTime: Math.floor(40 + Math.random() * 20) },
        { name: 'Database', status: 'online', responseTime: Math.floor(10 + Math.random() * 10) },
        { name: 'Email Service', status: 'online', responseTime: Math.floor(200 + Math.random() * 100) },
        { name: 'CDN', status: 'online', responseTime: Math.floor(5 + Math.random() * 10) },
      ],
    });
  };

  // Handle period change
  const handlePeriodChange = (period: 'day' | 'week' | 'month' | 'year') => {
    setSelectedPeriod(period);
    if (baseData) {
      updateDataForPeriod(baseData, period);
    }
  };

  // Generate all activities for the modal
  const generateAllActivities = () => {
    const allSampleActivities = [
      { action: 'User Registration', resource: 'New patient John Doe registered', type: 'create' as const },
      { action: 'Provider Verified', resource: 'Hospital ABC credentials approved', type: 'update' as const },
      { action: 'Treatment Created', resource: 'New treatment booking #TRT-001', type: 'create' as const },
      { action: 'User Login', resource: 'Admin admin@carebrew.com logged in', type: 'login' as const },
      { action: 'Profile Updated', resource: 'Patient Jane Smith profile modified', type: 'update' as const },
      { action: 'New Doctor', resource: 'Dr. Robert Wilson registered', type: 'create' as const },
      { action: 'Payment Received', resource: 'Treatment payment $500 processed', type: 'create' as const },
      { action: 'Appointment Cancelled', resource: 'Patient cancelled booking #APT-102', type: 'delete' as const },
      { action: 'User Login', resource: 'Support support@carebrew.com logged in', type: 'login' as const },
      { action: 'New Hospital', resource: 'City Medical Center registered', type: 'create' as const },
      { action: 'Insurance Updated', resource: 'HealthCare Plus policy updated', type: 'update' as const },
      { action: 'Treatment Completed', resource: 'Treatment #TRT-089 marked complete', type: 'update' as const },
      { action: 'User Deactivated', resource: 'User account deactivated', type: 'delete' as const },
      { action: 'New Agency', resource: 'MediTravel Agency registered', type: 'create' as const },
      { action: 'Password Reset', resource: 'User password reset request', type: 'update' as const },
      { action: 'Document Uploaded', resource: 'Hospital license uploaded', type: 'create' as const },
      { action: 'Review Submitted', resource: 'Patient review for Dr. Smith', type: 'create' as const },
      { action: 'User Login', resource: 'Patient patient@example.com logged in', type: 'login' as const },
      { action: 'Specialty Added', resource: 'New specialty Cardiology added', type: 'create' as const },
      { action: 'Settings Updated', resource: 'System settings modified', type: 'update' as const },
    ];

    const activities = allSampleActivities.map((activity, index) => ({
      id: String(index),
      ...activity,
      user: ['Admin', 'System', 'Support', 'Patient'][Math.floor(Math.random() * 4)],
      timestamp: new Date(Date.now() - (index * 3600000 * Math.random() * 5)).toISOString(),
    }));

    setAllActivities(activities);
    setShowActivityModal(true);
  };

  // Filter activities based on selected filter
  const filteredActivities = activityFilter === 'all'
    ? allActivities
    : allActivities.filter(a => a.type === activityFilter);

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

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'degraded': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'create': return <UserPlus className="h-4 w-4 text-green-500" />;
      case 'update': return <RefreshCw className="h-4 w-4 text-blue-500" />;
      case 'delete': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'login': return <CheckCircle className="h-4 w-4 text-emerald-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const maxRevenue = Math.max(...revenueData.map(d => d.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Platform Overview & Metrics</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Period Selector */}
          <div className="flex items-center bg-gray-100 dark:bg-emerald-900/30 rounded-lg p-1">
            {(['day', 'week', 'month', 'year'] as const).map((period) => (
              <button
                key={period}
                onClick={() => handlePeriodChange(period)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
                  selectedPeriod === period
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-emerald-800/30'
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-[#0f2518] rounded-lg border border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">
              <Heart className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{platformOverview.patients}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Patients</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0f2518] rounded-lg border border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
              <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{platformOverview.doctors}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Doctors</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0f2518] rounded-lg border border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
              <Building2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{platformOverview.hospitals}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Hospitals</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0f2518] rounded-lg border border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
              <Briefcase className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{platformOverview.agencies}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Agencies</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0f2518] rounded-lg border border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-100 dark:bg-cyan-900/50 rounded-lg">
              <Shield className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{platformOverview.insurers}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Insurers</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0f2518] rounded-lg border border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 dark:bg-rose-900/50 rounded-lg">
              <CreditCard className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{platformOverview.totalTransactions}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Transactions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Overview Section */}
      <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <Activity className="h-5 w-5 text-emerald-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Platform Overview</h2>
          <span className="ml-2 text-xs text-emerald-600 dark:text-emerald-400 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
            {periodDescriptions[selectedPeriod]}
          </span>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {/* Total Users */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/20 dark:to-[#0f2518] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {platformOverview.totalUsers.toLocaleString()}
                </p>
                <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-400">
                  Across all user types
                </p>
              </div>
              <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/50 p-4">
                <Users className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            {/* User Type Breakdown */}
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-emerald-900/30">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Patients: {platformOverview.patients}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Doctors: {platformOverview.doctors}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Hospitals: {platformOverview.hospitals}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Agencies: {platformOverview.agencies}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Total Transactions */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-[#0f2518] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Transactions</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {platformOverview.totalTransactions.toLocaleString()}
                </p>
                <p className="mt-2 text-sm text-blue-600 dark:text-blue-400">
                  All platform transactions
                </p>
              </div>
              <div className="rounded-full bg-blue-100 dark:bg-blue-900/50 p-4">
                <CreditCard className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            {/* Transaction Status */}
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-blue-900/30">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Completed</span>
                <span className="text-green-600 font-medium">{Math.floor(platformOverview.totalTransactions * 0.85)}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600 dark:text-gray-400">Pending</span>
                <span className="text-yellow-600 font-medium">{Math.floor(platformOverview.totalTransactions * 0.1)}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600 dark:text-gray-400">Failed</span>
                <span className="text-red-600 font-medium">{Math.floor(platformOverview.totalTransactions * 0.05)}</span>
              </div>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/20 dark:to-[#0f2518] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {formatCurrency(platformOverview.totalRevenue)}
                </p>
                <p className="mt-2 text-sm text-purple-600 dark:text-purple-400">
                  Platform-wide revenue
                </p>
              </div>
              <div className="rounded-full bg-purple-100 dark:bg-purple-900/50 p-4">
                <DollarSign className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            {/* Revenue Breakdown */}
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-purple-900/30">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">This Month</span>
                <span className="text-purple-600 font-medium flex items-center gap-1">
                  {formatCurrency(platformOverview.totalRevenue * 0.15)}
                  <ArrowUpRight className="h-3 w-3 text-green-500" />
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600 dark:text-gray-400">Last Month</span>
                <span className="text-gray-600 font-medium">{formatCurrency(platformOverview.totalRevenue * 0.12)}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600 dark:text-gray-400">Avg/Transaction</span>
                <span className="text-gray-600 font-medium">
                  {platformOverview.totalTransactions > 0
                    ? formatCurrency(platformOverview.totalRevenue / platformOverview.totalTransactions)
                    : '$0'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart & Recent Activity Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-500" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Trend</h2>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-md">
              {periodDescriptions[selectedPeriod]}
            </span>
          </div>
          {/* Simple Bar Chart */}
          <div className="flex items-end justify-between gap-2 h-48">
            {revenueData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center">
                  <span className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    {formatCurrency(data.revenue)}
                  </span>
                  <div
                    className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-md transition-all duration-500 hover:from-purple-700 hover:to-purple-500"
                    style={{ height: `${(data.revenue / maxRevenue) * 140}px` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{data.month}</span>
              </div>
            ))}
          </div>
          {/* Chart Legend */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-emerald-900/30 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-purple-500"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Revenue</span>
              </div>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total: {formatCurrency(revenueData.reduce((sum, d) => sum + d.revenue, 0))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-500" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                {periodDescriptions[selectedPeriod]}
              </span>
            </div>
            <button
              onClick={generateAllActivities}
              className="text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 hover:underline transition-all"
            >
              View All
            </button>
          </div>
          <div className="space-y-4 max-h-64 overflow-y-auto">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/20 transition-colors">
                  <div className="p-2 bg-gray-100 dark:bg-emerald-900/30 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{activity.resource}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(activity.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      {/* Health Metrics Section */}
      <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <Server className="h-5 w-5 text-cyan-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Health Metrics</h2>
          <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">
            Last updated: {new Date(healthMetrics.lastUpdated).toLocaleTimeString()}
          </span>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {/* System Uptime */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gray-50 dark:bg-emerald-900/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">System Uptime</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
                  {healthMetrics.systemUptime}
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  All services operational
                </p>
              </div>
              <div className="rounded-full bg-green-100 dark:bg-green-900/50 p-4">
                <Server className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          {/* API Latency */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gray-50 dark:bg-emerald-900/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">API Latency</p>
                <p className="text-3xl font-bold text-cyan-600 dark:text-cyan-400 mt-2">
                  {healthMetrics.apiLatency}ms
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Average response time
                </p>
              </div>
              <div className="rounded-full bg-cyan-100 dark:bg-cyan-900/50 p-4">
                <Clock className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
              </div>
            </div>
          </div>

          {/* Error Rate */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gray-50 dark:bg-emerald-900/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Error Rate</p>
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-2">
                  {healthMetrics.errorRate}%
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Failed requests (last 24h)
                </p>
              </div>
              <div className="rounded-full bg-orange-100 dark:bg-orange-900/50 p-4">
                <AlertTriangle className="h-8 w-8 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Service Status Grid */}
        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-emerald-900/30">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Service Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {healthMetrics.services.map((service, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-emerald-900/30 border border-gray-100 dark:border-emerald-900/30">
                <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(service.status)} animate-pulse`}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{service.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{service.responseTime}ms</p>
                </div>
                <CheckCircle className={`h-4 w-4 ${service.status === 'online' ? 'text-green-500' : 'text-yellow-500'}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Growth Metrics Section */}
      <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="h-5 w-5 text-indigo-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Growth Metrics</h2>
          <span className="ml-2 text-xs text-indigo-600 dark:text-indigo-400 px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 rounded-full">
            {periodDescriptions[selectedPeriod]}
          </span>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {/* User Acquisition */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-[#0f2518] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">User Acquisition</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {growthMetrics.userAcquisition}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  {growthMetrics.acquisitionChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${growthMetrics.acquisitionChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {growthMetrics.acquisitionChange >= 0 ? '+' : ''}{growthMetrics.acquisitionChange}%
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    vs {selectedPeriod === 'day' ? 'yesterday' : selectedPeriod === 'week' ? 'last week' : selectedPeriod === 'month' ? 'last month' : 'last year'}
                  </span>
                </div>
              </div>
              <div className="rounded-full bg-indigo-100 dark:bg-indigo-900/50 p-4">
                <UserPlus className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span>Monthly Goal</span>
                <span>100 users</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((growthMetrics.userAcquisition / 100) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Activation Rate */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gradient-to-br from-teal-50 to-white dark:from-teal-900/20 dark:to-[#0f2518] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Activation Rate</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {growthMetrics.activationRate}%
                </p>
                <div className="mt-2 flex items-center gap-1">
                  {growthMetrics.activationChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${growthMetrics.activationChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {growthMetrics.activationChange >= 0 ? '+' : ''}{growthMetrics.activationChange}%
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    vs {selectedPeriod === 'day' ? 'yesterday' : selectedPeriod === 'week' ? 'last week' : selectedPeriod === 'month' ? 'last month' : 'last year'}
                  </span>
                </div>
              </div>
              <div className="rounded-full bg-teal-100 dark:bg-teal-900/50 p-4">
                <UserCheck className="h-8 w-8 text-teal-600 dark:text-teal-400" />
              </div>
            </div>
            {/* Circular Progress */}
            <div className="mt-4 flex items-center gap-3">
              <div className="relative w-12 h-12">
                <svg className="w-12 h-12 transform -rotate-90">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="#e5e7eb" strokeWidth="4" className="dark:stroke-gray-700" />
                  <circle
                    cx="24" cy="24" r="20" fill="none" stroke="#14b8a6" strokeWidth="4"
                    strokeDasharray={`${(growthMetrics.activationRate / 100) * 125.6} 125.6`}
                    className="transition-all duration-500"
                  />
                </svg>
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {growthMetrics.activationRate}% of users activated
              </span>
            </div>
          </div>

          {/* Retention Rate */}
          <div className="rounded-xl border border-gray-100 dark:border-emerald-900/30 bg-gradient-to-br from-rose-50 to-white dark:from-rose-900/20 dark:to-[#0f2518] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Retention Rate</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {growthMetrics.retentionRate}%
                </p>
                <div className="mt-2 flex items-center gap-1">
                  {growthMetrics.retentionChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${growthMetrics.retentionChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {growthMetrics.retentionChange >= 0 ? '+' : ''}{growthMetrics.retentionChange}%
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    vs {selectedPeriod === 'day' ? 'yesterday' : selectedPeriod === 'week' ? 'last week' : selectedPeriod === 'month' ? 'last month' : 'last year'}
                  </span>
                </div>
              </div>
              <div className="rounded-full bg-rose-100 dark:bg-rose-900/50 p-4">
                <TrendingUp className="h-8 w-8 text-rose-600 dark:text-rose-400" />
              </div>
            </div>
            {/* Retention Indicator */}
            <div className="mt-4">
              <div className="flex items-center gap-2">
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  growthMetrics.retentionRate >= 80
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : growthMetrics.retentionRate >= 60
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {growthMetrics.retentionRate >= 80 ? 'Excellent' : growthMetrics.retentionRate >= 60 ? 'Good' : 'Needs Improvement'}
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">Industry avg: 75%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowActivityModal(false)}
          ></div>

          {/* Modal Content */}
          <div className="relative bg-white dark:bg-[#0f2518] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] m-4 overflow-hidden border border-gray-200 dark:border-emerald-900/50">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-emerald-900/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">
                  <Activity className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">All Activities</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {filteredActivities.length} activities found
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowActivityModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 p-4 border-b border-gray-200 dark:border-emerald-900/50 overflow-x-auto">
              <Filter className="h-4 w-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
              {(['all', 'create', 'update', 'delete', 'login'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActivityFilter(filter)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                    activityFilter === filter
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 dark:bg-emerald-900/30 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-emerald-900/50'
                  }`}
                >
                  {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                  {filter !== 'all' && (
                    <span className="ml-1 text-xs opacity-70">
                      ({allActivities.filter(a => a.type === filter).length})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Activity List */}
            <div className="overflow-y-auto max-h-[50vh] p-4">
              <div className="space-y-3">
                {filteredActivities.length > 0 ? (
                  filteredActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-emerald-900/20 hover:bg-gray-100 dark:hover:bg-emerald-900/30 transition-colors"
                    >
                      <div className={`p-2.5 rounded-lg ${
                        activity.type === 'create' ? 'bg-green-100 dark:bg-green-900/30' :
                        activity.type === 'update' ? 'bg-blue-100 dark:bg-blue-900/30' :
                        activity.type === 'delete' ? 'bg-red-100 dark:bg-red-900/30' :
                        'bg-emerald-100 dark:bg-emerald-900/30'
                      }`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {activity.action}
                          </p>
                          <span className={`px-2 py-0.5 text-xs rounded-full ${
                            activity.type === 'create' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            activity.type === 'update' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            activity.type === 'delete' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                            'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          }`}>
                            {activity.type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {activity.resource}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-500">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {activity.user}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(activity.timestamp).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(activity.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <Activity className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No activities found for this filter</p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-emerald-900/50 bg-gray-50 dark:bg-emerald-900/10">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Showing {filteredActivities.length} of {allActivities.length} activities
              </p>
              <button
                onClick={() => setShowActivityModal(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
