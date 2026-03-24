import { useEffect, useState } from 'react';
import {
  CreditCard, Search, RefreshCw, Download, Clock, CheckCircle, XCircle,
  AlertTriangle, DollarSign, Building2, Briefcase, TrendingUp, TrendingDown,
  Calendar, Receipt, ArrowUpRight, ArrowDownRight, Eye, ChevronLeft,
  ChevronRight, Filter, Wallet, PiggyBank, Banknote, CircleDollarSign,
  FileText, Send, MoreHorizontal, ExternalLink, BadgePercent, Zap,
} from 'lucide-react';
import { toast } from 'sonner';

type TabType = 'platform' | 'hospital' | 'agency' | 'gateway';

interface PlatformTransaction {
  id: string;
  type: 'transaction_fee' | 'subscription' | 'commission' | 'refund';
  description: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  source: string;
  sourceType: 'hospital' | 'agency' | 'patient' | 'insurer';
  createdAt: string;
  processedAt?: string;
}

interface HospitalBilling {
  id: string;
  hospitalId: string;
  hospitalName: string;
  plan: 'basic' | 'professional' | 'enterprise';
  billingCycle: 'monthly' | 'quarterly' | 'annual';
  amount: number;
  status: 'paid' | 'pending' | 'overdue' | 'cancelled';
  dueDate: string;
  paidDate?: string;
  invoiceNumber: string;
  lastPaymentMethod?: string;
}

interface AgencyBilling {
  id: string;
  agencyId: string;
  agencyName: string;
  plan: 'starter' | 'growth' | 'enterprise';
  billingCycle: 'monthly' | 'annual';
  amount: number;
  status: 'paid' | 'pending' | 'overdue' | 'cancelled';
  dueDate: string;
  paidDate?: string;
  invoiceNumber: string;
  activePatients: number;
  commission: number;
}

interface PaymentGateway {
  id: string;
  name: string;
  provider: 'stripe' | 'razorpay' | 'paypal' | 'bank_transfer';
  status: 'active' | 'inactive' | 'maintenance';
  successRate: number;
  totalTransactions: number;
  totalVolume: number;
  lastTransaction: string;
  fees: string;
  avgProcessingTime: string;
}

const transactionTypeConfig = {
  transaction_fee: { label: 'Transaction Fee', icon: Receipt, color: 'blue', bgColor: 'bg-blue-50 dark:bg-blue-900/30', textColor: 'text-blue-600 dark:text-blue-400' },
  subscription: { label: 'Subscription', icon: Calendar, color: 'purple', bgColor: 'bg-purple-50 dark:bg-purple-900/30', textColor: 'text-purple-600 dark:text-purple-400' },
  commission: { label: 'Commission', icon: BadgePercent, color: 'emerald', bgColor: 'bg-emerald-50 dark:bg-emerald-900/30', textColor: 'text-emerald-600 dark:text-emerald-400' },
  refund: { label: 'Refund', icon: ArrowDownRight, color: 'red', bgColor: 'bg-red-50 dark:bg-red-900/30', textColor: 'text-red-600 dark:text-red-400' },
};

const statusConfig = {
  completed: { label: 'Completed', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  paid: { label: 'Paid', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  pending: { label: 'Pending', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', textColor: 'text-amber-700 dark:text-amber-400', dotColor: 'bg-amber-500' },
  overdue: { label: 'Overdue', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-900/30', textColor: 'text-red-700 dark:text-red-400', dotColor: 'bg-red-500' },
  failed: { label: 'Failed', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-900/30', textColor: 'text-red-700 dark:text-red-400', dotColor: 'bg-red-500' },
  cancelled: { label: 'Cancelled', bgLight: 'bg-gray-50', bgDark: 'dark:bg-gray-900/30', textColor: 'text-gray-700 dark:text-gray-400', dotColor: 'bg-gray-500' },
  active: { label: 'Active', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  inactive: { label: 'Inactive', bgLight: 'bg-gray-50', bgDark: 'dark:bg-gray-900/30', textColor: 'text-gray-700 dark:text-gray-400', dotColor: 'bg-gray-500' },
  maintenance: { label: 'Maintenance', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', textColor: 'text-amber-700 dark:text-amber-400', dotColor: 'bg-amber-500' },
};

const planConfig = {
  basic: { label: 'Basic', color: 'gray' },
  starter: { label: 'Starter', color: 'gray' },
  professional: { label: 'Professional', color: 'blue' },
  growth: { label: 'Growth', color: 'blue' },
  enterprise: { label: 'Enterprise', color: 'purple' },
};

const gatewayConfig = {
  stripe: { label: 'Stripe', color: 'purple' },
  razorpay: { label: 'Razorpay', color: 'blue' },
  paypal: { label: 'PayPal', color: 'blue' },
  bank_transfer: { label: 'Bank Transfer', color: 'emerald' },
};

// Generate sample data
const generatePlatformTransactions = (): PlatformTransaction[] => {
  const types: PlatformTransaction['type'][] = ['transaction_fee', 'subscription', 'commission', 'refund'];
  const statuses: PlatformTransaction['status'][] = ['completed', 'completed', 'completed', 'pending', 'failed'];
  const sources = ['City Medical Center', 'MediTravel Agency', 'Dr. Smith Clinic', 'HealthPlus Insurance', 'Patient Portal'];
  const sourceTypes: PlatformTransaction['sourceType'][] = ['hospital', 'agency', 'hospital', 'insurer', 'patient'];

  return Array.from({ length: 50 }, (_, i) => {
    const type = types[Math.floor(Math.random() * types.length)];
    const sourceIdx = Math.floor(Math.random() * sources.length);
    return {
      id: `tx-${i + 1}`,
      type,
      description: type === 'transaction_fee' ? 'Treatment transaction fee' :
                   type === 'subscription' ? 'Monthly subscription payment' :
                   type === 'commission' ? 'Patient referral commission' : 'Refund processed',
      amount: type === 'refund' ? -(Math.random() * 500 + 50) : (Math.random() * 2000 + 100),
      currency: 'USD',
      status: statuses[Math.floor(Math.random() * statuses.length)],
      source: sources[sourceIdx],
      sourceType: sourceTypes[sourceIdx],
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      processedAt: Math.random() > 0.2 ? new Date(Date.now() - Math.random() * 29 * 24 * 60 * 60 * 1000).toISOString() : undefined,
    };
  });
};

const generateHospitalBillings = (): HospitalBilling[] => {
  const hospitals = [
    { id: 'h1', name: 'City Medical Center', plan: 'enterprise' as const },
    { id: 'h2', name: 'HealthFirst Hospital', plan: 'professional' as const },
    { id: 'h3', name: 'Care Plus Clinic', plan: 'basic' as const },
    { id: 'h4', name: 'Metro General Hospital', plan: 'enterprise' as const },
    { id: 'h5', name: 'Sunrise Medical', plan: 'professional' as const },
    { id: 'h6', name: 'Global Health Center', plan: 'enterprise' as const },
    { id: 'h7', name: 'Community Care Hospital', plan: 'basic' as const },
    { id: 'h8', name: 'Premier Medical Institute', plan: 'professional' as const },
  ];

  const statuses: HospitalBilling['status'][] = ['paid', 'paid', 'paid', 'pending', 'overdue'];
  const cycles: HospitalBilling['billingCycle'][] = ['monthly', 'quarterly', 'annual'];

  return hospitals.map((hospital, i) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const cycle = cycles[Math.floor(Math.random() * cycles.length)];
    const baseAmount = hospital.plan === 'enterprise' ? 2999 : hospital.plan === 'professional' ? 999 : 299;
    const multiplier = cycle === 'annual' ? 10 : cycle === 'quarterly' ? 2.7 : 1;

    return {
      id: `hb-${i + 1}`,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      plan: hospital.plan,
      billingCycle: cycle,
      amount: baseAmount * multiplier,
      status,
      dueDate: new Date(Date.now() + (Math.random() * 30 - 15) * 24 * 60 * 60 * 1000).toISOString(),
      paidDate: status === 'paid' ? new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      invoiceNumber: `INV-H-${2024}${String(i + 1).padStart(4, '0')}`,
      lastPaymentMethod: status === 'paid' ? ['Credit Card', 'Bank Transfer', 'Wire Transfer'][Math.floor(Math.random() * 3)] : undefined,
    };
  });
};

const generateAgencyBillings = (): AgencyBilling[] => {
  const agencies = [
    { id: 'a1', name: 'MediTravel International', plan: 'enterprise' as const },
    { id: 'a2', name: 'Global Health Tours', plan: 'growth' as const },
    { id: 'a3', name: 'CareBridge Agency', plan: 'starter' as const },
    { id: 'a4', name: 'Wellness Journeys', plan: 'growth' as const },
    { id: 'a5', name: 'Premier Medical Tourism', plan: 'enterprise' as const },
    { id: 'a6', name: 'HealthConnect Agency', plan: 'starter' as const },
  ];

  const statuses: AgencyBilling['status'][] = ['paid', 'paid', 'paid', 'pending', 'overdue'];
  const cycles: AgencyBilling['billingCycle'][] = ['monthly', 'annual'];

  return agencies.map((agency, i) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const cycle = cycles[Math.floor(Math.random() * cycles.length)];
    const baseAmount = agency.plan === 'enterprise' ? 1999 : agency.plan === 'growth' ? 699 : 199;
    const multiplier = cycle === 'annual' ? 10 : 1;

    return {
      id: `ab-${i + 1}`,
      agencyId: agency.id,
      agencyName: agency.name,
      plan: agency.plan,
      billingCycle: cycle,
      amount: baseAmount * multiplier,
      status,
      dueDate: new Date(Date.now() + (Math.random() * 30 - 15) * 24 * 60 * 60 * 1000).toISOString(),
      paidDate: status === 'paid' ? new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      invoiceNumber: `INV-A-${2024}${String(i + 1).padStart(4, '0')}`,
      activePatients: Math.floor(Math.random() * 100 + 10),
      commission: Math.random() * 5000 + 500,
    };
  });
};

const generatePaymentGateways = (): PaymentGateway[] => {
  return [
    {
      id: 'pg-1',
      name: 'Stripe Connect',
      provider: 'stripe',
      status: 'active',
      successRate: 99.2,
      totalTransactions: 15420,
      totalVolume: 2456780,
      lastTransaction: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      fees: '2.9% + $0.30',
      avgProcessingTime: '2-3 seconds',
    },
    {
      id: 'pg-2',
      name: 'Razorpay Gateway',
      provider: 'razorpay',
      status: 'active',
      successRate: 98.8,
      totalTransactions: 8750,
      totalVolume: 1234560,
      lastTransaction: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      fees: '2% + GST',
      avgProcessingTime: '3-5 seconds',
    },
    {
      id: 'pg-3',
      name: 'PayPal Business',
      provider: 'paypal',
      status: 'active',
      successRate: 97.5,
      totalTransactions: 3210,
      totalVolume: 567890,
      lastTransaction: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      fees: '3.49% + $0.49',
      avgProcessingTime: '5-10 seconds',
    },
    {
      id: 'pg-4',
      name: 'Direct Bank Transfer',
      provider: 'bank_transfer',
      status: 'active',
      successRate: 100,
      totalTransactions: 890,
      totalVolume: 890450,
      lastTransaction: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      fees: '$25 flat',
      avgProcessingTime: '1-3 business days',
    },
  ];
};

export function BillingRevenue() {
  const [activeTab, setActiveTab] = useState<TabType>('platform');
  const [platformTransactions, setPlatformTransactions] = useState<PlatformTransaction[]>([]);
  const [hospitalBillings, setHospitalBillings] = useState<HospitalBilling[]>([]);
  const [agencyBillings, setAgencyBillings] = useState<AgencyBilling[]>([]);
  const [paymentGateways, setPaymentGateways] = useState<PaymentGateway[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const itemsPerPage = 10;

  const fetchData = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setPlatformTransactions(generatePlatformTransactions());
      setHospitalBillings(generateHospitalBillings());
      setAgencyBillings(generateAgencyBillings());
      setPaymentGateways(generatePaymentGateways());
    } catch (error) {
      console.error('Failed to fetch billing data:', error);
      toast.error('Failed to load billing data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
    toast.success('Billing data refreshed');
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, activeTab, dateRange]);

  // Filter data
  const filteredTransactions = platformTransactions.filter(tx => {
    const matchesSearch = searchQuery === '' ||
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.source.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredHospitalBillings = hospitalBillings.filter(billing => {
    const matchesSearch = searchQuery === '' ||
      billing.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      billing.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || billing.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAgencyBillings = agencyBillings.filter(billing => {
    const matchesSearch = searchQuery === '' ||
      billing.agencyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      billing.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || billing.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination helper
  const getPaginatedData = (data: any[]) => {
    const totalPages = Math.ceil(data.length / itemsPerPage);
    const paginated = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    return { paginated, totalPages, total: data.length };
  };

  // Stats
  const stats = {
    totalRevenue: platformTransactions.filter(tx => tx.status === 'completed' && tx.amount > 0).reduce((acc, tx) => acc + tx.amount, 0),
    pendingRevenue: platformTransactions.filter(tx => tx.status === 'pending').reduce((acc, tx) => acc + tx.amount, 0),
    transactionFees: platformTransactions.filter(tx => tx.type === 'transaction_fee' && tx.status === 'completed').reduce((acc, tx) => acc + tx.amount, 0),
    subscriptionRevenue: platformTransactions.filter(tx => tx.type === 'subscription' && tx.status === 'completed').reduce((acc, tx) => acc + tx.amount, 0),
    hospitalsPaid: hospitalBillings.filter(b => b.status === 'paid').length,
    hospitalsOverdue: hospitalBillings.filter(b => b.status === 'overdue').length,
    hospitalRevenue: hospitalBillings.filter(b => b.status === 'paid').reduce((acc, b) => acc + b.amount, 0),
    agenciesPaid: agencyBillings.filter(b => b.status === 'paid').length,
    agenciesOverdue: agencyBillings.filter(b => b.status === 'overdue').length,
    agencyRevenue: agencyBillings.filter(b => b.status === 'paid').reduce((acc, b) => acc + b.amount, 0),
    gatewayVolume: paymentGateways.reduce((acc, g) => acc + g.totalVolume, 0),
    avgSuccessRate: paymentGateways.filter(g => g.status === 'active').reduce((acc, g) => acc + g.successRate, 0) / paymentGateways.filter(g => g.status === 'active').length,
  };

  const formatCurrency = (amount: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return `${formatDate(dateString)} ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${config.bgLight} ${config.bgDark} ${config.textColor}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`}></span>
        {config.label}
      </span>
    );
  };

  const PlanBadge = ({ plan }: { plan: string }) => {
    const config = planConfig[plan as keyof typeof planConfig] || { label: plan, color: 'gray' };
    const colorClasses: Record<string, string> = {
      gray: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
      blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
      purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
    };
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded ${colorClasses[config.color]}`}>
        {config.label}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-emerald-200 dark:border-emerald-900"></div>
            <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading billing data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Billing & Revenue</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage platform revenue, subscriptions, and payment processing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as typeof dateRange)}
            className="px-3 py-2 text-sm bg-white dark:bg-[#0f2518] border border-gray-200 dark:border-emerald-900/50 rounded-lg text-gray-900 dark:text-white"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#0f2518] border border-gray-200 dark:border-emerald-900/50 rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/30 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.totalRevenue)}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">+12.5%</span>
            <span className="text-gray-500 dark:text-gray-400">from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Revenue</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.pendingRevenue)}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div className="mt-3 text-xs text-amber-600 dark:text-amber-400 font-medium">
            Awaiting processing
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Hospital Subscriptions</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.hospitalRevenue)}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="text-emerald-600 dark:text-emerald-400">{stats.hospitalsPaid} paid</span>
            {stats.hospitalsOverdue > 0 && (
              <>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="text-red-600 dark:text-red-400">{stats.hospitalsOverdue} overdue</span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Gateway Volume</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.gatewayVolume)}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <Zap className="h-3 w-3" />
            <span>{stats.avgSuccessRate.toFixed(1)}% success rate</span>
          </div>
        </div>
      </div>

      {/* Revenue Breakdown */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Revenue Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Receipt className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-medium text-blue-700 dark:text-blue-400">Transaction Fees</span>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.transactionFees)}</p>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-xs font-medium text-purple-700 dark:text-purple-400">Subscriptions</span>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.subscriptionRevenue)}</p>
          </div>
          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Hospital SaaS</span>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.hospitalRevenue)}</p>
          </div>
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400">Agency Revenue</span>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">{formatCurrency(stats.agencyRevenue)}</p>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-100 dark:border-emerald-900/30">
          <nav className="flex px-4" aria-label="Tabs">
            {[
              { id: 'platform', label: 'Platform Revenue', icon: CircleDollarSign },
              { id: 'hospital', label: 'Hospital Billing', icon: Building2 },
              { id: 'agency', label: 'Agency Billing', icon: Briefcase },
              { id: 'gateway', label: 'Payment Gateway', icon: CreditCard },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`relative flex items-center gap-2 px-4 py-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500"></span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Search and Filters */}
        <div className="p-4 border-b border-gray-100 dark:border-emerald-900/30">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0a1a0f] border-0 rounded-lg focus:ring-2 focus:ring-emerald-500 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 text-sm bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg text-gray-900 dark:text-white"
              >
                <option value="all">All Status</option>
                {(activeTab === 'platform') && (
                  <>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </>
                )}
                {(activeTab === 'hospital' || activeTab === 'agency') && (
                  <>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                  </>
                )}
                {activeTab === 'gateway' && (
                  <>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="maintenance">Maintenance</option>
                  </>
                )}
              </select>
              <button
                onClick={() => toast.info('Export feature coming soon')}
                className="p-2.5 text-gray-500 dark:text-gray-400 bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30 transition-colors"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Platform Revenue Tab */}
        {activeTab === 'platform' && (() => {
          const { paginated, totalPages, total } = getPaginatedData(filteredTransactions);
          return (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-emerald-900/10">
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Transaction</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Source</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase hidden md:table-cell">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                    {paginated.map((tx) => {
                      const typeConfig = transactionTypeConfig[tx.type];
                      return (
                        <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/10">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`h-10 w-10 rounded-lg ${typeConfig.bgColor} flex items-center justify-center`}>
                                <typeConfig.icon className={`h-5 w-5 ${typeConfig.textColor}`} />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{tx.description}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">ID: {tx.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded ${typeConfig.bgColor} ${typeConfig.textColor}`}>
                              {typeConfig.label}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <p className="text-sm text-gray-700 dark:text-gray-300">{tx.source}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{tx.sourceType}</p>
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge status={tx.status} />
                          </td>
                          <td className="px-4 py-4 text-right">
                            <span className={`text-sm font-semibold ${tx.amount < 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                              {tx.amount < 0 ? '-' : '+'}{formatCurrency(Math.abs(tx.amount))}
                            </span>
                          </td>
                          <td className="px-4 py-4 hidden md:table-cell">
                            <span className="text-sm text-gray-500 dark:text-gray-400">{formatDateTime(tx.createdAt)}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-emerald-900/30 flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, total)} of {total}</p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 disabled:opacity-50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30"><ChevronLeft className="h-4 w-4" /></button>
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 disabled:opacity-50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {/* Hospital Billing Tab */}
        {activeTab === 'hospital' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {filteredHospitalBillings.map((billing) => (
              <div key={billing.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{billing.hospitalName}</h4>
                        <PlanBadge plan={billing.plan} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {billing.invoiceNumber} • {billing.billingCycle} billing
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{formatCurrency(billing.amount)}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Due: {formatDate(billing.dueDate)}
                      </p>
                    </div>
                    <StatusBadge status={billing.status} />
                    <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {billing.status === 'overdue' && (
                  <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="text-xs text-red-700 dark:text-red-400">Payment overdue. Send reminder?</span>
                    <button className="ml-auto px-2 py-1 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded">
                      Send Reminder
                    </button>
                  </div>
                )}
              </div>
            ))}
            {filteredHospitalBillings.length === 0 && (
              <div className="p-12 text-center">
                <Building2 className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No hospital billings found</p>
              </div>
            )}
          </div>
        )}

        {/* Agency Billing Tab */}
        {activeTab === 'agency' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {filteredAgencyBillings.map((billing) => (
              <div key={billing.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                      <Briefcase className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{billing.agencyName}</h4>
                        <PlanBadge plan={billing.plan} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {billing.invoiceNumber} • {billing.activePatients} active patients
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{formatCurrency(billing.amount)}</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">
                        +{formatCurrency(billing.commission)} commission
                      </p>
                    </div>
                    <StatusBadge status={billing.status} />
                    <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {filteredAgencyBillings.length === 0 && (
              <div className="p-12 text-center">
                <Briefcase className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No agency billings found</p>
              </div>
            )}
          </div>
        )}

        {/* Payment Gateway Tab */}
        {activeTab === 'gateway' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {paymentGateways.map((gateway) => {
              const providerConfig = gatewayConfig[gateway.provider];
              return (
                <div key={gateway.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`h-12 w-12 rounded-xl bg-${providerConfig.color}-50 dark:bg-${providerConfig.color}-900/30 flex items-center justify-center`}>
                        <CreditCard className={`h-6 w-6 text-${providerConfig.color}-600 dark:text-${providerConfig.color}-400`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{gateway.name}</h4>
                          <StatusBadge status={gateway.status} />
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          Fees: {gateway.fees} • Processing: {gateway.avgProcessingTime}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{formatCurrency(gateway.totalVolume)}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total volume</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Transactions</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{gateway.totalTransactions.toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Success Rate</p>
                      <p className={`text-lg font-semibold ${gateway.successRate >= 99 ? 'text-emerald-600 dark:text-emerald-400' : gateway.successRate >= 95 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                        {gateway.successRate}%
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Avg Transaction</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(gateway.totalVolume / gateway.totalTransactions)}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Last Transaction</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDateTime(gateway.lastTransaction)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
