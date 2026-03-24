import { useEffect, useState } from 'react';
import {
  Blocks, Search, RefreshCw, Download, Clock, CheckCircle, XCircle,
  AlertTriangle, Activity, Server, Database, Link2, Hash, ArrowUpRight,
  ArrowDownRight, FileCode, Shield, Cpu, HardDrive, Wifi, WifiOff,
  ChevronLeft, ChevronRight, Eye, Copy, ExternalLink, Zap, Globe,
  Lock, Unlock, TrendingUp, TrendingDown, MoreHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';

type TabType = 'transactions' | 'contracts' | 'anchoring' | 'nodes';

interface Transaction {
  id: string;
  txHash: string;
  type: 'record_anchoring' | 'contract_deploy' | 'data_verification' | 'access_grant' | 'access_revoke';
  status: 'confirmed' | 'pending' | 'failed';
  blockNumber: number;
  timestamp: string;
  from: string;
  to: string;
  gasUsed: number;
  gasPrice: string;
  value: string;
  description: string;
}

interface SmartContract {
  id: string;
  name: string;
  address: string;
  type: 'medical_records' | 'access_control' | 'consent_management' | 'audit_trail' | 'identity';
  status: 'active' | 'paused' | 'deprecated';
  version: string;
  deployedAt: string;
  lastInteraction: string;
  totalTransactions: number;
  owner: string;
}

interface AnchoringRecord {
  id: string;
  recordType: 'patient_record' | 'treatment' | 'prescription' | 'lab_result' | 'consent';
  recordId: string;
  txHash: string;
  status: 'anchored' | 'pending' | 'failed';
  timestamp: string;
  blockNumber?: number;
  dataHash: string;
  verifiedAt?: string;
}

interface BlockchainNode {
  id: string;
  name: string;
  endpoint: string;
  type: 'validator' | 'full' | 'light';
  status: 'online' | 'offline' | 'syncing';
  peers: number;
  latency: number;
  blockHeight: number;
  lastBlock: string;
  uptime: number;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  version: string;
}

const transactionTypeConfig = {
  record_anchoring: { label: 'Record Anchoring', icon: Database, color: 'blue' },
  contract_deploy: { label: 'Contract Deploy', icon: FileCode, color: 'purple' },
  data_verification: { label: 'Data Verification', icon: Shield, color: 'emerald' },
  access_grant: { label: 'Access Grant', icon: Unlock, color: 'green' },
  access_revoke: { label: 'Access Revoke', icon: Lock, color: 'red' },
};

const statusConfig = {
  confirmed: { label: 'Confirmed', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  pending: { label: 'Pending', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', textColor: 'text-amber-700 dark:text-amber-400', dotColor: 'bg-amber-500' },
  failed: { label: 'Failed', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-900/30', textColor: 'text-red-700 dark:text-red-400', dotColor: 'bg-red-500' },
  active: { label: 'Active', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  paused: { label: 'Paused', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', textColor: 'text-amber-700 dark:text-amber-400', dotColor: 'bg-amber-500' },
  deprecated: { label: 'Deprecated', bgLight: 'bg-gray-50', bgDark: 'dark:bg-gray-900/30', textColor: 'text-gray-700 dark:text-gray-400', dotColor: 'bg-gray-500' },
  anchored: { label: 'Anchored', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  online: { label: 'Online', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  offline: { label: 'Offline', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-900/30', textColor: 'text-red-700 dark:text-red-400', dotColor: 'bg-red-500' },
  syncing: { label: 'Syncing', bgLight: 'bg-blue-50', bgDark: 'dark:bg-blue-900/30', textColor: 'text-blue-700 dark:text-blue-400', dotColor: 'bg-blue-500' },
};

const contractTypeConfig = {
  medical_records: { label: 'Medical Records', color: 'blue' },
  access_control: { label: 'Access Control', color: 'purple' },
  consent_management: { label: 'Consent Management', color: 'emerald' },
  audit_trail: { label: 'Audit Trail', color: 'amber' },
  identity: { label: 'Identity', color: 'cyan' },
};

// Generate sample data
const generateSampleTransactions = (): Transaction[] => {
  const types: Transaction['type'][] = ['record_anchoring', 'contract_deploy', 'data_verification', 'access_grant', 'access_revoke'];
  const statuses: Transaction['status'][] = ['confirmed', 'confirmed', 'confirmed', 'pending', 'failed'];

  return Array.from({ length: 50 }, (_, i) => ({
    id: `tx-${i + 1}`,
    txHash: `0x${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`,
    type: types[Math.floor(Math.random() * types.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    blockNumber: 1000000 + Math.floor(Math.random() * 100000),
    timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    from: `0x${Math.random().toString(16).slice(2, 42)}`,
    to: `0x${Math.random().toString(16).slice(2, 42)}`,
    gasUsed: 21000 + Math.floor(Math.random() * 100000),
    gasPrice: `${(Math.random() * 50 + 10).toFixed(2)} Gwei`,
    value: `${(Math.random() * 0.1).toFixed(6)} ETH`,
    description: ['Patient record anchored', 'Smart contract deployed', 'Data integrity verified', 'Access granted to provider', 'Access revoked from provider'][Math.floor(Math.random() * 5)],
  }));
};

const generateSampleContracts = (): SmartContract[] => {
  return [
    {
      id: 'contract-1',
      name: 'MedicalRecordsRegistry',
      address: '0x1234567890abcdef1234567890abcdef12345678',
      type: 'medical_records',
      status: 'active',
      version: '2.1.0',
      deployedAt: '2024-01-15T10:30:00Z',
      lastInteraction: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      totalTransactions: 15420,
      owner: '0xabcdef1234567890abcdef1234567890abcdef12',
    },
    {
      id: 'contract-2',
      name: 'AccessControlManager',
      address: '0x2345678901abcdef2345678901abcdef23456789',
      type: 'access_control',
      status: 'active',
      version: '1.5.0',
      deployedAt: '2024-02-20T14:45:00Z',
      lastInteraction: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      totalTransactions: 8750,
      owner: '0xabcdef1234567890abcdef1234567890abcdef12',
    },
    {
      id: 'contract-3',
      name: 'ConsentRegistry',
      address: '0x3456789012abcdef3456789012abcdef34567890',
      type: 'consent_management',
      status: 'active',
      version: '1.2.0',
      deployedAt: '2024-03-10T09:00:00Z',
      lastInteraction: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      totalTransactions: 5230,
      owner: '0xabcdef1234567890abcdef1234567890abcdef12',
    },
    {
      id: 'contract-4',
      name: 'AuditTrailLogger',
      address: '0x4567890123abcdef4567890123abcdef45678901',
      type: 'audit_trail',
      status: 'active',
      version: '1.0.0',
      deployedAt: '2024-01-05T08:00:00Z',
      lastInteraction: new Date(Date.now() - 1000 * 60 * 1).toISOString(),
      totalTransactions: 45890,
      owner: '0xabcdef1234567890abcdef1234567890abcdef12',
    },
    {
      id: 'contract-5',
      name: 'IdentityVerifier',
      address: '0x5678901234abcdef5678901234abcdef56789012',
      type: 'identity',
      status: 'paused',
      version: '1.3.0',
      deployedAt: '2024-02-01T11:30:00Z',
      lastInteraction: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      totalTransactions: 2150,
      owner: '0xabcdef1234567890abcdef1234567890abcdef12',
    },
  ];
};

const generateSampleAnchoringRecords = (): AnchoringRecord[] => {
  const types: AnchoringRecord['recordType'][] = ['patient_record', 'treatment', 'prescription', 'lab_result', 'consent'];
  const statuses: AnchoringRecord['status'][] = ['anchored', 'anchored', 'anchored', 'pending', 'failed'];

  return Array.from({ length: 30 }, (_, i) => ({
    id: `anchor-${i + 1}`,
    recordType: types[Math.floor(Math.random() * types.length)],
    recordId: `REC-${100000 + i}`,
    txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    blockNumber: statuses[Math.floor(Math.random() * statuses.length)] === 'anchored' ? 1000000 + Math.floor(Math.random() * 100000) : undefined,
    dataHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    verifiedAt: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString() : undefined,
  }));
};

const generateSampleNodes = (): BlockchainNode[] => {
  return [
    {
      id: 'node-1',
      name: 'Primary Validator',
      endpoint: 'https://node1.carebrew.blockchain',
      type: 'validator',
      status: 'online',
      peers: 24,
      latency: 45,
      blockHeight: 1234567,
      lastBlock: new Date(Date.now() - 1000 * 12).toISOString(),
      uptime: 99.98,
      cpuUsage: 35,
      memoryUsage: 62,
      diskUsage: 45,
      version: '1.12.0',
    },
    {
      id: 'node-2',
      name: 'Secondary Validator',
      endpoint: 'https://node2.carebrew.blockchain',
      type: 'validator',
      status: 'online',
      peers: 22,
      latency: 52,
      blockHeight: 1234567,
      lastBlock: new Date(Date.now() - 1000 * 12).toISOString(),
      uptime: 99.95,
      cpuUsage: 42,
      memoryUsage: 58,
      diskUsage: 43,
      version: '1.12.0',
    },
    {
      id: 'node-3',
      name: 'Full Node - US East',
      endpoint: 'https://us-east.carebrew.blockchain',
      type: 'full',
      status: 'online',
      peers: 18,
      latency: 120,
      blockHeight: 1234565,
      lastBlock: new Date(Date.now() - 1000 * 36).toISOString(),
      uptime: 99.85,
      cpuUsage: 28,
      memoryUsage: 55,
      diskUsage: 67,
      version: '1.12.0',
    },
    {
      id: 'node-4',
      name: 'Full Node - EU West',
      endpoint: 'https://eu-west.carebrew.blockchain',
      type: 'full',
      status: 'syncing',
      peers: 15,
      latency: 180,
      blockHeight: 1234500,
      lastBlock: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      uptime: 98.50,
      cpuUsage: 75,
      memoryUsage: 82,
      diskUsage: 71,
      version: '1.11.5',
    },
    {
      id: 'node-5',
      name: 'Light Node - Asia Pacific',
      endpoint: 'https://ap.carebrew.blockchain',
      type: 'light',
      status: 'offline',
      peers: 0,
      latency: 0,
      blockHeight: 1234000,
      lastBlock: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      uptime: 85.20,
      cpuUsage: 0,
      memoryUsage: 0,
      diskUsage: 35,
      version: '1.11.0',
    },
  ];
};

export function BlockchainManagement() {
  const [activeTab, setActiveTab] = useState<TabType>('transactions');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [contracts, setContracts] = useState<SmartContract[]>([]);
  const [anchoringRecords, setAnchoringRecords] = useState<AnchoringRecord[]>([]);
  const [nodes, setNodes] = useState<BlockchainNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const itemsPerPage = 10;

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // In a real app, fetch from blockchain API
      await new Promise(resolve => setTimeout(resolve, 500));
      setTransactions(generateSampleTransactions());
      setContracts(generateSampleContracts());
      setAnchoringRecords(generateSampleAnchoringRecords());
      setNodes(generateSampleNodes());
    } catch (error) {
      console.error('Failed to fetch blockchain data:', error);
      toast.error('Failed to load blockchain data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
    toast.success('Blockchain data refreshed');
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, activeTab]);

  // Filter data based on search and status
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = searchQuery === '' ||
      tx.txHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = searchQuery === '' ||
      contract.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contract.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAnchoringRecords = anchoringRecords.filter(record => {
    const matchesSearch = searchQuery === '' ||
      record.recordId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.txHash.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredNodes = nodes.filter(node => {
    const matchesSearch = searchQuery === '' ||
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.endpoint.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || node.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const getPaginatedData = (data: any[]) => {
    const totalPages = Math.ceil(data.length / itemsPerPage);
    const paginated = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    return { paginated, totalPages, total: data.length };
  };

  // Stats
  const stats = {
    totalTransactions: transactions.length,
    confirmedTx: transactions.filter(tx => tx.status === 'confirmed').length,
    pendingTx: transactions.filter(tx => tx.status === 'pending').length,
    failedTx: transactions.filter(tx => tx.status === 'failed').length,
    activeContracts: contracts.filter(c => c.status === 'active').length,
    totalContracts: contracts.length,
    anchoredRecords: anchoringRecords.filter(r => r.status === 'anchored').length,
    pendingAnchoring: anchoringRecords.filter(r => r.status === 'pending').length,
    onlineNodes: nodes.filter(n => n.status === 'online').length,
    totalNodes: nodes.length,
    avgLatency: Math.round(nodes.filter(n => n.status === 'online').reduce((acc, n) => acc + n.latency, 0) / nodes.filter(n => n.status === 'online').length || 0),
    currentBlockHeight: Math.max(...nodes.map(n => n.blockHeight)),
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateTime = (dateString: string) => {
    return `${formatDate(dateString)} ${formatTime(dateString)}`;
  };

  const truncateHash = (hash: string, start = 6, end = 4) => {
    return `${hash.slice(0, start)}...${hash.slice(-end)}`;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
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

  const ProgressBar = ({ value, max = 100, color = 'emerald' }: { value: number; max?: number; color?: string }) => {
    const percentage = Math.min((value / max) * 100, 100);
    const colorClasses: Record<string, string> = {
      emerald: 'bg-emerald-500',
      blue: 'bg-blue-500',
      amber: 'bg-amber-500',
      red: 'bg-red-500',
    };
    const bgColor = percentage > 80 ? colorClasses.red : percentage > 60 ? colorClasses.amber : colorClasses[color];

    return (
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div className={`h-2 rounded-full transition-all ${bgColor}`} style={{ width: `${percentage}%` }} />
      </div>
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
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading blockchain data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Blockchain Management</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor transactions, smart contracts, and network health
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#0f2518] border border-gray-200 dark:border-emerald-900/50 rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/30 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Block Height</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{stats.currentBlockHeight.toLocaleString()}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
              <Blocks className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">+{Math.floor(Math.random() * 100)} blocks</span>
            <span className="text-gray-500 dark:text-gray-400">last hour</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Transactions</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalTransactions}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
              <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="text-emerald-600 dark:text-emerald-400">{stats.confirmedTx} confirmed</span>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span className="text-amber-600 dark:text-amber-400">{stats.pendingTx} pending</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Smart Contracts</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{stats.activeContracts}/{stats.totalContracts}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
              <FileCode className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="mt-3 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            {stats.activeContracts} active contracts
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Network Nodes</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{stats.onlineNodes}/{stats.totalNodes}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-cyan-50 dark:bg-cyan-900/30 flex items-center justify-center">
              <Server className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <Zap className="h-3 w-3" />
            <span>Avg latency: {stats.avgLatency}ms</span>
          </div>
        </div>
      </div>

      {/* Network Health Summary */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Network Health</h3>
          <div className="flex items-center gap-2">
            {stats.onlineNodes === stats.totalNodes ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                <Wifi className="h-3 w-3" />
                All Systems Operational
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-3 w-3" />
                Partial Outage
              </span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
            <p className="text-xs text-gray-500 dark:text-gray-400">Anchored Records</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">{stats.anchoredRecords}</p>
            <p className="text-xs text-amber-600 dark:text-amber-400">{stats.pendingAnchoring} pending</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
            <p className="text-xs text-gray-500 dark:text-gray-400">Transaction Success Rate</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {((stats.confirmedTx / stats.totalTransactions) * 100).toFixed(1)}%
            </p>
            <p className="text-xs text-red-600 dark:text-red-400">{stats.failedTx} failed</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
            <p className="text-xs text-gray-500 dark:text-gray-400">Network Uptime</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">99.9%</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400">Last 30 days</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
            <p className="text-xs text-gray-500 dark:text-gray-400">Total Gas Used</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {(transactions.reduce((acc, tx) => acc + tx.gasUsed, 0) / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">All time</p>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-100 dark:border-emerald-900/30">
          <nav className="flex px-4" aria-label="Tabs">
            {[
              { id: 'transactions', label: 'Transaction Log', count: transactions.length, icon: Activity },
              { id: 'contracts', label: 'Smart Contracts', count: contracts.length, icon: FileCode },
              { id: 'anchoring', label: 'Anchoring Status', count: anchoringRecords.length, icon: Link2 },
              { id: 'nodes', label: 'Node Health', count: nodes.length, icon: Server },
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
                <span className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                  activeTab === tab.id
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                }`}>
                  {tab.count}
                </span>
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
                placeholder={activeTab === 'transactions' ? "Search by hash or description..." : "Search..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0a1a0f] border-0 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 text-sm bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900 dark:text-white cursor-pointer"
              >
                <option value="all">All Status</option>
                {activeTab === 'transactions' && (
                  <>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </>
                )}
                {activeTab === 'contracts' && (
                  <>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="deprecated">Deprecated</option>
                  </>
                )}
                {activeTab === 'anchoring' && (
                  <>
                    <option value="anchored">Anchored</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </>
                )}
                {activeTab === 'nodes' && (
                  <>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="syncing">Syncing</option>
                  </>
                )}
              </select>
              <button
                onClick={() => toast.info('Export feature coming soon')}
                title="Export to CSV"
                className="p-2.5 text-gray-500 dark:text-gray-400 bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'transactions' && (() => {
          const { paginated, totalPages, total } = getPaginatedData(filteredTransactions);
          return (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-emerald-900/10">
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Transaction</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">Block</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Gas</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                    {paginated.length > 0 ? paginated.map((tx) => {
                      const typeConfig = transactionTypeConfig[tx.type];
                      return (
                        <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`h-10 w-10 rounded-lg bg-${typeConfig.color}-50 dark:bg-${typeConfig.color}-900/30 flex items-center justify-center`}>
                                <Hash className={`h-5 w-5 text-${typeConfig.color}-600 dark:text-${typeConfig.color}-400`} />
                              </div>
                              <div>
                                <button
                                  onClick={() => copyToClipboard(tx.txHash, 'Transaction hash')}
                                  className="text-sm font-mono font-medium text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1"
                                >
                                  {truncateHash(tx.txHash)}
                                  <Copy className="h-3 w-3 opacity-50" />
                                </button>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{tx.description}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded bg-${typeConfig.color}-50 dark:bg-${typeConfig.color}-900/30 text-${typeConfig.color}-700 dark:text-${typeConfig.color}-400`}>
                              <typeConfig.icon className="h-3 w-3" />
                              {typeConfig.label}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge status={tx.status} />
                          </td>
                          <td className="px-4 py-4 hidden lg:table-cell">
                            <span className="text-sm text-gray-700 dark:text-gray-300">#{tx.blockNumber.toLocaleString()}</span>
                          </td>
                          <td className="px-4 py-4 hidden md:table-cell">
                            <span className="text-sm text-gray-500 dark:text-gray-400">{tx.gasUsed.toLocaleString()}</span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-sm text-gray-500 dark:text-gray-400">{formatDateTime(tx.timestamp)}</span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <button
                              onClick={() => toast.info('View transaction details')}
                              className="p-2 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan={7} className="px-4 py-16 text-center">
                          <div className="flex flex-col items-center">
                            <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
                              <Activity className="h-6 w-6 text-gray-400 dark:text-gray-500" />
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">No transactions found</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-emerald-900/30 flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, total)} of {total}
                  </p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 disabled:opacity-50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30"><ChevronLeft className="h-4 w-4" /></button>
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 disabled:opacity-50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {activeTab === 'contracts' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {filteredContracts.length > 0 ? filteredContracts.map((contract) => {
              const typeConfig = contractTypeConfig[contract.type];
              return (
                <div key={contract.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`h-12 w-12 rounded-xl bg-${typeConfig.color}-50 dark:bg-${typeConfig.color}-900/30 flex items-center justify-center`}>
                        <FileCode className={`h-6 w-6 text-${typeConfig.color}-600 dark:text-${typeConfig.color}-400`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{contract.name}</h4>
                          <span className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">v{contract.version}</span>
                          <StatusBadge status={contract.status} />
                        </div>
                        <button
                          onClick={() => copyToClipboard(contract.address, 'Contract address')}
                          className="mt-1 text-xs font-mono text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1"
                        >
                          {truncateHash(contract.address, 10, 8)}
                          <Copy className="h-3 w-3" />
                        </button>
                        <div className="mt-2 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                          <span className={`px-2 py-0.5 rounded bg-${typeConfig.color}-50 dark:bg-${typeConfig.color}-900/30 text-${typeConfig.color}-700 dark:text-${typeConfig.color}-400`}>
                            {typeConfig.label}
                          </span>
                          <span>Deployed {formatDate(contract.deployedAt)}</span>
                          <span>{contract.totalTransactions.toLocaleString()} transactions</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Last Interaction</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{formatDateTime(contract.lastInteraction)}</p>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                  <FileCode className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-base font-medium text-gray-900 dark:text-white">No contracts found</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'anchoring' && (() => {
          const { paginated, totalPages, total } = getPaginatedData(filteredAnchoringRecords);
          return (
            <>
              <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                {paginated.length > 0 ? paginated.map((record) => (
                  <div key={record.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          record.status === 'anchored' ? 'bg-emerald-50 dark:bg-emerald-900/30' :
                          record.status === 'pending' ? 'bg-amber-50 dark:bg-amber-900/30' :
                          'bg-red-50 dark:bg-red-900/30'
                        }`}>
                          {record.status === 'anchored' ? <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> :
                           record.status === 'pending' ? <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" /> :
                           <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">{record.recordId}</span>
                            <span className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded capitalize">
                              {record.recordType.replace('_', ' ')}
                            </span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(record.dataHash, 'Data hash')}
                            className="text-xs font-mono text-gray-500 dark:text-gray-400 hover:text-emerald-600 flex items-center gap-1"
                          >
                            Hash: {truncateHash(record.dataHash, 8, 6)}
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <StatusBadge status={record.status} />
                          {record.blockNumber && (
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Block #{record.blockNumber.toLocaleString()}</p>
                          )}
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{formatDateTime(record.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="p-12 text-center">
                    <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                      <Link2 className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="text-base font-medium text-gray-900 dark:text-white">No anchoring records found</p>
                  </div>
                )}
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

        {activeTab === 'nodes' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {filteredNodes.length > 0 ? filteredNodes.map((node) => (
              <div key={node.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                      node.status === 'online' ? 'bg-emerald-50 dark:bg-emerald-900/30' :
                      node.status === 'syncing' ? 'bg-blue-50 dark:bg-blue-900/30' :
                      'bg-red-50 dark:bg-red-900/30'
                    }`}>
                      {node.status === 'online' ? <Wifi className="h-6 w-6 text-emerald-600 dark:text-emerald-400" /> :
                       node.status === 'syncing' ? <RefreshCw className="h-6 w-6 text-blue-600 dark:text-blue-400 animate-spin" /> :
                       <WifiOff className="h-6 w-6 text-red-600 dark:text-red-400" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{node.name}</h4>
                        <span className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded capitalize">{node.type}</span>
                        <StatusBadge status={node.status} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{node.endpoint}</p>
                      <div className="mt-1 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span>v{node.version}</span>
                        <span>{node.peers} peers</span>
                        <span>{node.latency}ms latency</span>
                        <span>{node.uptime.toFixed(2)}% uptime</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Block #{node.blockHeight.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Last block: {formatDateTime(node.lastBlock)}</p>
                  </div>
                </div>

                {node.status !== 'offline' && (
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Cpu className="h-3 w-3" /> CPU
                        </span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{node.cpuUsage}%</span>
                      </div>
                      <ProgressBar value={node.cpuUsage} />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Database className="h-3 w-3" /> Memory
                        </span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{node.memoryUsage}%</span>
                      </div>
                      <ProgressBar value={node.memoryUsage} color="blue" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <HardDrive className="h-3 w-3" /> Disk
                        </span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{node.diskUsage}%</span>
                      </div>
                      <ProgressBar value={node.diskUsage} color="amber" />
                    </div>
                  </div>
                )}
              </div>
            )) : (
              <div className="p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                  <Server className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-base font-medium text-gray-900 dark:text-white">No nodes found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
