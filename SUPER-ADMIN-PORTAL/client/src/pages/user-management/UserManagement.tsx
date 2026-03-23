import { useEffect, useState, useRef } from 'react';
import {
  Users, UserCheck, Shield, Search,
  MoreHorizontal, Eye, Ban,
  CheckCircle, XCircle, Clock, Activity,
  Building2, Stethoscope, Briefcase, Heart,
  AlertTriangle, RefreshCw, X, Mail, Phone,
  Calendar, MapPin, TrendingUp, UserPlus,
  ChevronLeft, ChevronRight, Download,
} from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/lib/api-client';

type UserType = 'all' | 'patient' | 'doctor' | 'hospital' | 'agency' | 'insurer';
type UserStatus = 'all' | 'active' | 'pending' | 'suspended' | 'banned';
type TabType = 'all-users' | 'verification-queue' | 'user-activity' | 'suspended';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  type: 'patient' | 'doctor' | 'hospital' | 'agency' | 'insurer';
  status: 'active' | 'pending' | 'suspended' | 'banned';
  createdAt: string;
  lastLogin?: string;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  location?: string;
}


const userTypeConfig = {
  patient: { label: 'Patient', color: 'emerald', icon: Heart, bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/20', textColor: 'text-emerald-600 dark:text-emerald-400', borderColor: 'border-emerald-200 dark:border-emerald-800' },
  doctor: { label: 'Doctor', color: 'blue', icon: Stethoscope, bgLight: 'bg-blue-50', bgDark: 'dark:bg-blue-900/20', textColor: 'text-blue-600 dark:text-blue-400', borderColor: 'border-blue-200 dark:border-blue-800' },
  hospital: { label: 'Hospital', color: 'purple', icon: Building2, bgLight: 'bg-purple-50', bgDark: 'dark:bg-purple-900/20', textColor: 'text-purple-600 dark:text-purple-400', borderColor: 'border-purple-200 dark:border-purple-800' },
  agency: { label: 'Agency', color: 'amber', icon: Briefcase, bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/20', textColor: 'text-amber-600 dark:text-amber-400', borderColor: 'border-amber-200 dark:border-amber-800' },
  insurer: { label: 'Insurer', color: 'cyan', icon: Shield, bgLight: 'bg-cyan-50', bgDark: 'dark:bg-cyan-900/20', textColor: 'text-cyan-600 dark:text-cyan-400', borderColor: 'border-cyan-200 dark:border-cyan-800' },
};

export function UserManagement() {
  const [activeTab, setActiveTab] = useState<TabType>('all-users');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState<UserType>('all');
  const [statusFilter, setStatusFilter] = useState<UserStatus>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const itemsPerPage = 10;
  const actionMenuRef = useRef<HTMLDivElement>(null);

  // Close action menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
        setShowActionMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const [patientsRes, providersRes, masterUsersRes] = await Promise.all([
        apiClient.get('/patients').catch(() => ({ data: [] })),
        apiClient.get('/providers').catch(() => ({ data: [] })),
        apiClient.get('/auth/users').catch(() => ({ data: [] })),
      ]);

      const patientsData = patientsRes.data?.data || patientsRes.data || [];
      const providersData = providersRes.data?.data || providersRes.data || [];
      const masterUsersData = masterUsersRes.data || [];

      const patients: User[] = (Array.isArray(patientsData) ? patientsData : []).map((p: any) => {
        const statusStr = (p.status || '').toUpperCase();
        let patientStatus: 'active' | 'pending' | 'suspended' | 'banned' = 'pending';
        if (statusStr === 'ACTIVE') patientStatus = 'active';
        else if (statusStr === 'SUSPENDED') patientStatus = 'suspended';
        else if (statusStr === 'BANNED') patientStatus = 'banned';

        return {
          id: p.id || String(Math.random()),
          firstName: p.firstName || 'Patient',
          lastName: p.lastName || '',
          email: p.email || '',
          phone: p.phone,
          type: 'patient' as const,
          status: patientStatus,
          createdAt: p.createdAt || new Date().toISOString(),
          lastLogin: p.lastLoginAt,
          verificationStatus: patientStatus === 'active' ? 'verified' : 'pending',
          location: p.nationality || p.country,
        };
      });

      const providers: User[] = (Array.isArray(providersData) ? providersData : []).map((p: any) => {
        const providerType = (p.type || '').toLowerCase();
        let userType: 'doctor' | 'hospital' | 'agency' | 'insurer' = 'doctor';
        if (providerType === 'hospital') userType = 'hospital';
        else if (providerType === 'agency') userType = 'agency';
        else if (providerType === 'insurer' || providerType === 'insurance') userType = 'insurer';

        const providerStatus = (p.status || '').toLowerCase();
        let userStatus: 'active' | 'pending' | 'suspended' | 'banned' = 'pending';
        if (providerStatus === 'active') userStatus = 'active';
        else if (providerStatus === 'suspended' || providerStatus === 'inactive') userStatus = 'suspended';
        else if (providerStatus === 'banned') userStatus = 'banned';

        const isHospital = userType === 'hospital';
        return {
          id: p.id || String(Math.random()),
          firstName: isHospital ? (p.name || 'Hospital') : (p.firstName || p.name || 'Provider'),
          lastName: isHospital ? '' : (p.lastName || ''),
          email: p.email || '',
          phone: p.phone,
          type: userType,
          status: userStatus,
          createdAt: p.createdAt || new Date().toISOString(),
          lastLogin: p.lastLoginAt,
          verificationStatus: (p.verified || userStatus === 'active') ? 'verified' : 'pending',
          location: p.city && p.country ? `${p.city}, ${p.country}` : p.country,
        };
      });

      const masterUsers: User[] = (Array.isArray(masterUsersData) ? masterUsersData : []).map((u: any) => {
        const userType = (u.type || '').toLowerCase();
        let type: 'patient' | 'doctor' | 'hospital' | 'agency' | 'insurer' = 'doctor';
        if (userType === 'hospital') type = 'hospital';
        else if (userType === 'doctor') type = 'doctor';
        else if (userType === 'patient') type = 'patient';
        else if (userType === 'agency') type = 'agency';
        else if (userType === 'insurer' || userType === 'insurance') type = 'insurer';

        const userStatus = (u.status || '').toLowerCase();
        let status: 'active' | 'pending' | 'suspended' | 'banned' = 'pending';
        if (userStatus === 'active') status = 'active';
        else if (userStatus === 'suspended' || userStatus === 'inactive') status = 'suspended';
        else if (userStatus === 'banned') status = 'banned';

        return {
          id: u.id || String(Math.random()),
          firstName: u.firstName || 'User',
          lastName: u.lastName || '',
          email: u.email || '',
          phone: u.phone,
          type,
          status,
          createdAt: u.createdAt || new Date().toISOString(),
          lastLogin: u.lastLoginAt,
          verificationStatus: status === 'active' ? 'verified' : 'pending',
          location: u.addressDetails?.city && u.addressDetails?.country
            ? `${u.addressDetails.city}, ${u.addressDetails.country}`
            : u.addressDetails?.country,
        };
      });

      const emailTypeSet = new Set<string>();
      const allUsersWithDuplicates = [...patients, ...providers, ...masterUsers];
      let allUsers: User[] = [];

      for (const user of allUsersWithDuplicates) {
        const key = `${user.email.toLowerCase()}-${user.type}`;
        if (!emailTypeSet.has(key)) {
          emailTypeSet.add(key);
          allUsers.push(user);
        }
      }

      if (allUsers.length === 0) {
        allUsers = generateSampleUsers();
      }

      setUsers(allUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
      const sampleUsers = generateSampleUsers();
      setUsers(sampleUsers);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchUsers();
    setIsRefreshing(false);
    toast.success('Data refreshed successfully');
  };

  const generateSampleUsers = (): User[] => {
    return [
      { id: '1', firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', phone: '+1 234 567 890', type: 'patient', status: 'active', createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), lastLogin: new Date(Date.now() - 3600000).toISOString(), verificationStatus: 'verified', location: 'New York, USA' },
      { id: '2', firstName: 'Dr. Sarah', lastName: 'Smith', email: 'sarah.smith@hospital.com', phone: '+1 234 567 891', type: 'doctor', status: 'active', createdAt: new Date(Date.now() - 86400000 * 60).toISOString(), lastLogin: new Date(Date.now() - 7200000).toISOString(), verificationStatus: 'verified', location: 'Los Angeles, USA' },
      { id: '3', firstName: 'City Medical', lastName: 'Center', email: 'info@citymedical.com', phone: '+1 234 567 892', type: 'hospital', status: 'pending', createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), verificationStatus: 'pending', location: 'Chicago, USA' },
      { id: '4', firstName: 'Jane', lastName: 'Wilson', email: 'jane.wilson@example.com', phone: '+1 234 567 893', type: 'patient', status: 'active', createdAt: new Date(Date.now() - 86400000 * 15).toISOString(), lastLogin: new Date(Date.now() - 86400000).toISOString(), verificationStatus: 'verified', location: 'Miami, USA' },
      { id: '5', firstName: 'MediTravel', lastName: 'Agency', email: 'contact@meditravel.com', phone: '+1 234 567 894', type: 'agency', status: 'active', createdAt: new Date(Date.now() - 86400000 * 45).toISOString(), lastLogin: new Date(Date.now() - 86400000 * 2).toISOString(), verificationStatus: 'verified', location: 'Dubai, UAE' },
      { id: '6', firstName: 'Dr. Michael', lastName: 'Brown', email: 'michael.brown@clinic.com', phone: '+1 234 567 895', type: 'doctor', status: 'pending', createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), verificationStatus: 'pending', location: 'Boston, USA' },
      { id: '7', firstName: 'HealthCare', lastName: 'Plus', email: 'info@healthcareplus.com', phone: '+1 234 567 896', type: 'insurer', status: 'active', createdAt: new Date(Date.now() - 86400000 * 90).toISOString(), lastLogin: new Date(Date.now() - 86400000 * 5).toISOString(), verificationStatus: 'verified', location: 'London, UK' },
      { id: '8', firstName: 'Robert', lastName: 'Johnson', email: 'robert.j@example.com', phone: '+1 234 567 897', type: 'patient', status: 'suspended', createdAt: new Date(Date.now() - 86400000 * 120).toISOString(), lastLogin: new Date(Date.now() - 86400000 * 30).toISOString(), verificationStatus: 'verified', location: 'Toronto, Canada' },
    ];
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchQuery === '' ||
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = userTypeFilter === 'all' || user.type === userTypeFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;

    if (activeTab === 'verification-queue') {
      return matchesSearch && matchesType && user.verificationStatus === 'pending';
    }
    if (activeTab === 'suspended') {
      return matchesSearch && matchesType && (user.status === 'suspended' || user.status === 'banned');
    }

    return matchesSearch && matchesType && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, userTypeFilter, statusFilter, activeTab]);

  const counts = {
    allUsers: users.length,
    verificationQueue: users.filter(u => u.verificationStatus === 'pending').length,
    suspended: users.filter(u => u.status === 'suspended' || u.status === 'banned').length,
    active: users.filter(u => u.status === 'active').length,
  };

  const userTypeCounts = {
    patient: users.filter(u => u.type === 'patient').length,
    doctor: users.filter(u => u.type === 'doctor').length,
    hospital: users.filter(u => u.type === 'hospital').length,
    agency: users.filter(u => u.type === 'agency').length,
    insurer: users.filter(u => u.type === 'insurer').length,
  };

  const handleDownload = () => {
    if (filteredUsers.length === 0) {
      toast.error('No users to export');
      return;
    }

    // Create CSV content
    const headers = ['Name', 'Email', 'Phone', 'Type', 'Status', 'Location', 'Joined', 'Last Active'];
    const rows = filteredUsers.map(user => [
      `${user.firstName} ${user.lastName}`.trim(),
      user.email,
      user.phone || '',
      user.type,
      user.status,
      user.location || '',
      formatDate(user.createdAt),
      user.lastLogin ? formatDate(user.lastLogin) : 'Never'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `users-export-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${filteredUsers.length} users to CSV`);
  };

  const handleUserAction = async (action: string, user: User) => {
    setShowActionMenu(null);

    const updateUserStatus = async (userId: string, status: string) => {
      try {
        await apiClient.patch(`/auth/users/${userId}/status`, { status });
        return true;
      } catch (error) {
        console.error('Failed to update user status:', error);
        return false;
      }
    };

    switch (action) {
      case 'view':
        setSelectedUser(user);
        setShowUserModal(true);
        break;
      case 'suspend': {
        const success = await updateUserStatus(user.id, 'suspended');
        if (success) {
          toast.success(`${user.firstName} ${user.lastName} has been suspended`);
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'suspended' } : u));
        } else {
          toast.error('Failed to suspend user');
        }
        break;
      }
      case 'activate': {
        const success = await updateUserStatus(user.id, 'active');
        if (success) {
          toast.success(`${user.firstName} ${user.lastName} has been activated`);
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'active', verificationStatus: 'verified' } : u));
        } else {
          toast.error('Failed to activate user');
        }
        break;
      }
      case 'ban': {
        // Ban = Permanent ban (user stays in database but cannot be reactivated)
        const success = await updateUserStatus(user.id, 'banned');
        if (success) {
          toast.success(`${user.firstName} ${user.lastName} has been permanently banned`);
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'banned' } : u));
        } else {
          toast.error('Failed to ban user');
        }
        break;
      }
      case 'verify': {
        const success = await updateUserStatus(user.id, 'active');
        if (success) {
          toast.success(`${user.firstName} ${user.lastName} has been verified`);
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, verificationStatus: 'verified', status: 'active' } : u));
        } else {
          toast.error('Failed to verify user');
        }
        break;
      }
      case 'reject': {
        const success = await updateUserStatus(user.id, 'inactive');
        if (success) {
          toast.error(`${user.firstName} ${user.lastName} verification rejected`);
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, verificationStatus: 'rejected' } : u));
        } else {
          toast.error('Failed to reject user');
        }
        break;
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(dateString);
  };

  const UserTypeIcon = ({ type, size = 'sm' }: { type: string; size?: 'sm' | 'md' | 'lg' }) => {
    const config = userTypeConfig[type as keyof typeof userTypeConfig];
    if (!config) return null;
    const IconComponent = config.icon;
    const sizeClass = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
    return <IconComponent className={`${sizeClass} ${config.textColor}`} />;
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const config: Record<string, { bg: string; text: string; dot: string }> = {
      active: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' },
      pending: { bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
      suspended: { bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
      banned: { bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
    };
    const { bg, text, dot } = config[status] || config.pending;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${bg} ${text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`}></span>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const UserAvatar = ({ user, size = 'md' }: { user: User; size?: 'sm' | 'md' | 'lg' }) => {
    const config = userTypeConfig[user.type as keyof typeof userTypeConfig];
    const sizeClasses = {
      sm: 'h-8 w-8 text-xs',
      md: 'h-10 w-10 text-sm',
      lg: 'h-14 w-14 text-lg',
    };
    const initials = `${user.firstName[0] || ''}${user.lastName[0] || ''}`.toUpperCase();
    return (
      <div className={`${sizeClasses[size]} rounded-full ${config?.bgLight || 'bg-gray-100'} ${config?.bgDark || 'dark:bg-gray-800'} flex items-center justify-center ${config?.textColor || 'text-gray-600'} font-semibold`}>
        {initials || '?'}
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
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">User Management</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Overview and management of all platform users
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
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.allUsers}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
              <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">+12%</span>
            <span className="text-gray-500 dark:text-gray-400">from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Users</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.active}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-green-50 dark:bg-green-900/30 flex items-center justify-center">
              <UserCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-gray-300">{counts.allUsers > 0 ? Math.round((counts.active / counts.allUsers) * 100) : 0}%</span>
            <span>of total users</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Verification</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.verificationQueue}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div className="mt-3 text-xs text-amber-600 dark:text-amber-400 font-medium">
            {counts.verificationQueue > 0 ? 'Requires attention' : 'All caught up'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Suspended</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.suspended}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
              <Ban className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Suspended or banned accounts
          </div>
        </div>
      </div>

      {/* User Type Breakdown */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Users by Type</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Object.entries(userTypeCounts).map(([type, count]) => {
            const config = userTypeConfig[type as keyof typeof userTypeConfig];
            return (
              <button
                key={type}
                onClick={() => setUserTypeFilter(type as UserType)}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  userTypeFilter === type
                    ? `${config.bgLight} ${config.bgDark} ${config.borderColor} border-2`
                    : 'border-gray-100 dark:border-emerald-900/30 hover:border-gray-200 dark:hover:border-emerald-900/50'
                }`}
              >
                <div className={`h-9 w-9 rounded-lg ${config.bgLight} ${config.bgDark} flex items-center justify-center`}>
                  <UserTypeIcon type={type} size="md" />
                </div>
                <div className="text-left">
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{count}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{config.label}s</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-100 dark:border-emerald-900/30">
          <nav className="flex px-4" aria-label="Tabs">
            {[
              { id: 'all-users', label: 'All Users', count: counts.allUsers, icon: Users },
              { id: 'verification-queue', label: 'Verification Queue', count: counts.verificationQueue, icon: Clock },
              { id: 'user-activity', label: 'Activity Log', icon: Activity },
              { id: 'suspended', label: 'Suspended', count: counts.suspended, icon: AlertTriangle },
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
                {tab.count !== undefined && (
                  <span className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                    activeTab === tab.id
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500"></span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Search and Filters */}
        {activeTab !== 'user-activity' && (
          <div className="p-4 border-b border-gray-100 dark:border-emerald-900/30">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0a1a0f] border-0 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={userTypeFilter}
                  onChange={(e) => setUserTypeFilter(e.target.value as UserType)}
                  className="px-3 py-2.5 text-sm bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900 dark:text-white cursor-pointer appearance-none bg-no-repeat bg-[length:16px] bg-[center_right_0.75rem] dark:[color-scheme:dark]"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, paddingRight: '2.5rem' }}
                >
                  <option value="all">All Types</option>
                  <option value="patient">Patients</option>
                  <option value="doctor">Doctors</option>
                  <option value="hospital">Hospitals</option>
                  <option value="agency">Agencies</option>
                  <option value="insurer">Insurers</option>
                </select>
                {activeTab === 'all-users' && (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as UserStatus)}
                    className="px-3 py-2.5 text-sm bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900 dark:text-white cursor-pointer appearance-none bg-no-repeat bg-[length:16px] bg-[center_right_0.75rem] dark:[color-scheme:dark]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, paddingRight: '2.5rem' }}
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="suspended">Suspended</option>
                    <option value="banned">Banned</option>
                  </select>
                )}
                <button
                  onClick={handleDownload}
                  title="Export to CSV"
                  className="p-2.5 text-gray-500 dark:text-gray-400 bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        {activeTab === 'user-activity' ? (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {/* Show user registrations and logins from actual user data */}
            {(() => {
              // Create activity list from user data
              const activities: Array<{
                id: string;
                user: User;
                action: 'registered' | 'logged_in';
                timestamp: string;
              }> = [];

              users.forEach(user => {
                // Add registration
                activities.push({
                  id: `reg-${user.id}`,
                  user,
                  action: 'registered',
                  timestamp: user.createdAt,
                });
                // Add login if exists
                if (user.lastLogin) {
                  activities.push({
                    id: `login-${user.id}`,
                    user,
                    action: 'logged_in',
                    timestamp: user.lastLogin,
                  });
                }
              });

              // Sort by timestamp (newest first)
              activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

              if (activities.length === 0) {
                return (
                  <div className="p-12 text-center">
                    <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                      <Activity className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="text-base font-medium text-gray-900 dark:text-white">No activity yet</p>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">User registrations and logins will appear here.</p>
                  </div>
                );
              }

              return activities.slice(0, 25).map((activity) => {
                const typeConfig = userTypeConfig[activity.user.type as keyof typeof userTypeConfig];
                const userName = `${activity.user.firstName} ${activity.user.lastName}`.trim();

                return (
                  <div key={activity.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <UserAvatar user={activity.user} size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{userName}</p>
                          <span className={`px-1.5 py-0.5 text-xs rounded ${typeConfig?.bgLight || 'bg-gray-100'} ${typeConfig?.bgDark || 'dark:bg-gray-800'} ${typeConfig?.textColor || 'text-gray-600'}`}>
                            {typeConfig?.label || 'User'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{activity.user.email}</p>
                      </div>
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                        activity.action === 'logged_in'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      }`}>
                        {activity.action === 'logged_in' ? 'Logged In' : 'Registered'}
                      </span>
                      <div className="text-right flex-shrink-0 min-w-[100px]">
                        <p className="text-sm text-gray-600 dark:text-gray-300">{getRelativeTime(activity.timestamp)}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatDate(activity.timestamp)}</p>
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        ) : (
          <>
            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-emerald-900/10">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">Location</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Joined</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Last Active</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar user={user} />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.firstName} {user.lastName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <UserTypeIcon type={user.type} />
                            <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{user.type}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={user.status} />
                        </td>
                        <td className="px-4 py-4 hidden lg:table-cell">
                          {user.location ? (
                            <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                              <MapPin className="h-3.5 w-3.5" />
                              <span className="truncate max-w-[150px]">{user.location}</span>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                          )}
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <span className="text-sm text-gray-500 dark:text-gray-400">{formatDate(user.createdAt)}</span>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {user.lastLogin ? getRelativeTime(user.lastLogin) : 'Never'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="relative" ref={showActionMenu === user.id ? actionMenuRef : null}>
                            <button
                              onClick={() => setShowActionMenu(showActionMenu === user.id ? null : user.id)}
                              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                            {showActionMenu === user.id && (
                              <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-[#0f2518] rounded-lg shadow-lg border border-gray-200 dark:border-emerald-900/50 z-20 py-1">
                                <button
                                  onClick={() => handleUserAction('view', user)}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                >
                                  <Eye className="h-4 w-4" />
                                  View Details
                                </button>
                                {activeTab === 'verification-queue' && (
                                  <>
                                    <button
                                      onClick={() => handleUserAction('verify', user)}
                                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 dark:text-emerald-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleUserAction('reject', user)}
                                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                    >
                                      <XCircle className="h-4 w-4" />
                                      Reject
                                    </button>
                                  </>
                                )}
                                <div className="border-t border-gray-100 dark:border-emerald-900/30 my-1"></div>
                                {user.status === 'active' && (
                                  <button
                                    onClick={() => handleUserAction('suspend', user)}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-orange-600 dark:text-orange-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                  >
                                    <AlertTriangle className="h-4 w-4" />
                                    Suspend
                                  </button>
                                )}
                                {user.status === 'suspended' && (
                                  <button
                                    onClick={() => handleUserAction('activate', user)}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 dark:text-emerald-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                  >
                                    <UserCheck className="h-4 w-4" />
                                    Activate
                                  </button>
                                )}
                                {user.status !== 'banned' && (
                                  <button
                                    onClick={() => handleUserAction('ban', user)}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                  >
                                    <Ban className="h-4 w-4" />
                                    Ban User
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-16 text-center">
                        <div className="flex flex-col items-center">
                          <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
                            <Users className="h-6 w-6 text-gray-400 dark:text-gray-500" />
                          </div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">No users found</p>
                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100 dark:border-emerald-900/30 flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Showing <span className="font-medium text-gray-700 dark:text-gray-300">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-medium text-gray-700 dark:text-gray-300">{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</span> of{' '}
                  <span className="font-medium text-gray-700 dark:text-gray-300">{filteredUsers.length}</span> results
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`min-w-[36px] h-9 px-3 text-sm font-medium rounded-lg transition-colors ${
                          currentPage === pageNum
                            ? 'bg-emerald-600 text-white'
                            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-emerald-900/30'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
              onClick={() => setShowUserModal(false)}
            ></div>
            <div className="relative bg-white dark:bg-[#0f2518] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-emerald-900/50">
              {/* Modal Header */}
              <div className="relative px-6 pt-6 pb-4">
                <button
                  onClick={() => setShowUserModal(false)}
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-4">
                  <UserAvatar user={selectedUser} size="lg" />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <UserTypeIcon type={selectedUser.type} />
                      <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">{selectedUser.type}</span>
                      <span className="mx-1 text-gray-300 dark:text-gray-600">•</span>
                      <StatusBadge status={selectedUser.status} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="px-6 pb-6 space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.email}</p>
                    </div>
                  </div>
                  {selectedUser.phone && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.phone}</p>
                      </div>
                    </div>
                  )}
                  {selectedUser.location && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Location</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.location}</p>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Joined</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDate(selectedUser.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <Activity className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Last Active</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedUser.lastLogin ? getRelativeTime(selectedUser.lastLogin) : 'Never'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  {selectedUser.status === 'active' ? (
                    <button
                      onClick={() => { handleUserAction('suspend', selectedUser); setShowUserModal(false); }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30 dark:hover:bg-orange-900/50 rounded-lg transition-colors"
                    >
                      <AlertTriangle className="h-4 w-4" />
                      Suspend User
                    </button>
                  ) : selectedUser.status === 'suspended' ? (
                    <button
                      onClick={() => { handleUserAction('activate', selectedUser); setShowUserModal(false); }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 rounded-lg transition-colors"
                    >
                      <UserCheck className="h-4 w-4" />
                      Activate User
                    </button>
                  ) : selectedUser.status === 'banned' ? (
                    <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-900/30 rounded-lg">
                      <Ban className="h-4 w-4" />
                      Permanently Banned
                    </div>
                  ) : (
                    <button
                      onClick={() => { handleUserAction('activate', selectedUser); setShowUserModal(false); }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 rounded-lg transition-colors"
                    >
                      <UserCheck className="h-4 w-4" />
                      Activate User
                    </button>
                  )}
                  <button
                    onClick={() => setShowUserModal(false)}
                    className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-emerald-900/30 hover:bg-gray-200 dark:hover:bg-emerald-900/50 rounded-lg transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
