import { useEffect, useState, useRef } from 'react';
import {
  Building2, Search, MoreHorizontal, Eye, CheckCircle, XCircle,
  Clock, FileText, AlertTriangle, RefreshCw, X, Mail, Phone,
  Calendar, MapPin, ChevronLeft, ChevronRight, Download,
  ClipboardList, Shield, FileCheck, ListChecks, Globe, Users,
  Briefcase, CheckSquare, Square, ChevronDown, ChevronUp,
} from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/lib/api-client';

type TabType = 'pipeline' | 'credentials' | 'decisions' | 'checklist';
type PipelineStatus = 'all' | 'pending' | 'in_review' | 'approved' | 'rejected';

interface Hospital {
  id: string;
  name: string;
  email: string;
  phone?: string;
  adminName: string;
  adminEmail: string;
  type: string;
  registrationNumber?: string;
  accreditation?: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  onboardingStep: number;
  totalSteps: number;
  location?: string;
  createdAt: string;
  updatedAt?: string;
  credentials?: Credential[];
  checklistItems?: ChecklistItem[];
}

interface Credential {
  id: string;
  hospitalId: string;
  type: string;
  name: string;
  fileUrl?: string;
  status: 'pending' | 'verified' | 'rejected';
  uploadedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  notes?: string;
}

interface ChecklistItem {
  id: string;
  hospitalId: string;
  step: number;
  title: string;
  description: string;
  completed: boolean;
  completedAt?: string;
  required: boolean;
}

const statusConfig = {
  pending: { label: 'Pending', color: 'amber', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', textColor: 'text-amber-700 dark:text-amber-400', dotColor: 'bg-amber-500' },
  in_review: { label: 'In Review', color: 'blue', bgLight: 'bg-blue-50', bgDark: 'dark:bg-blue-900/30', textColor: 'text-blue-700 dark:text-blue-400', dotColor: 'bg-blue-500' },
  approved: { label: 'Approved', color: 'emerald', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400', dotColor: 'bg-emerald-500' },
  rejected: { label: 'Rejected', color: 'red', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-900/30', textColor: 'text-red-700 dark:text-red-400', dotColor: 'bg-red-500' },
};

const credentialStatusConfig = {
  pending: { label: 'Pending Review', color: 'amber', bgLight: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', textColor: 'text-amber-700 dark:text-amber-400' },
  verified: { label: 'Verified', color: 'emerald', bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', textColor: 'text-emerald-700 dark:text-emerald-400' },
  rejected: { label: 'Rejected', color: 'red', bgLight: 'bg-red-50', bgDark: 'dark:bg-red-900/30', textColor: 'text-red-700 dark:text-red-400' },
};

const defaultChecklistTemplate: Omit<ChecklistItem, 'id' | 'hospitalId' | 'completed' | 'completedAt'>[] = [
  { step: 1, title: 'Basic Information', description: 'Hospital name, contact details, and location', required: true },
  { step: 2, title: 'Registration Documents', description: 'Upload hospital registration certificate', required: true },
  { step: 3, title: 'Accreditation Proof', description: 'Upload accreditation documents (JCI, NABH, etc.)', required: true },
  { step: 4, title: 'Tax Documents', description: 'Upload tax registration and compliance documents', required: true },
  { step: 5, title: 'Infrastructure Details', description: 'Beds, ICU, operation theaters information', required: true },
  { step: 6, title: 'Staff Information', description: 'Number of doctors, nurses, and support staff', required: false },
  { step: 7, title: 'Services & Specialties', description: 'List of medical services and specialties offered', required: true },
  { step: 8, title: 'Insurance Partnerships', description: 'Tie-ups with insurance providers', required: false },
  { step: 9, title: 'Bank Details', description: 'Account information for payments', required: true },
  { step: 10, title: 'Agreement Signing', description: 'Sign the partnership agreement', required: true },
];

export function HospitalOnboarding() {
  const [activeTab, setActiveTab] = useState<TabType>('pipeline');
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PipelineStatus>('all');
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [showHospitalModal, setShowHospitalModal] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedChecklist, setExpandedChecklist] = useState<string | null>(null);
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

  const fetchHospitals = async () => {
    setIsLoading(true);
    try {
      // Fetch from providers endpoint with type=hospital
      const [providersRes, masterUsersRes] = await Promise.all([
        apiClient.get('/providers?type=hospital').catch(() => ({ data: [] })),
        apiClient.get('/auth/users').catch(() => ({ data: [] })),
      ]);

      const providersData = providersRes.data?.data || providersRes.data || [];
      const masterUsersData = masterUsersRes.data || [];

      // Map providers to Hospital interface
      const providerHospitals: Hospital[] = (Array.isArray(providersData) ? providersData : [])
        .filter((p: any) => (p.type || '').toLowerCase() === 'hospital')
        .map((p: any) => {
          const statusStr = (p.status || '').toLowerCase();
          let status: Hospital['status'] = 'pending';
          if (statusStr === 'active' || statusStr === 'approved') status = 'approved';
          else if (statusStr === 'in_review' || statusStr === 'pending_verification') status = 'in_review';
          else if (statusStr === 'rejected') status = 'rejected';

          // Generate checklist items based on available data
          const checklistItems = generateChecklistItems(p);
          const completedSteps = checklistItems.filter(c => c.completed).length;

          return {
            id: p.id,
            name: p.name || 'Unknown Hospital',
            email: p.email || '',
            phone: p.phone,
            adminName: p.adminName || '',
            adminEmail: p.adminEmail || p.email || '',
            type: p.facilities?.hospitalType || 'General',
            registrationNumber: p.facilities?.registrationNumber,
            accreditation: p.accreditations?.[0]?.type,
            status,
            onboardingStep: completedSteps,
            totalSteps: defaultChecklistTemplate.length,
            location: p.city && p.country ? `${p.city}, ${p.country}` : p.country || p.city,
            createdAt: p.createdAt || new Date().toISOString(),
            updatedAt: p.updatedAt,
            credentials: generateCredentials(p),
            checklistItems,
          };
        });

      // Map master_user hospitals
      const masterUserHospitals: Hospital[] = (Array.isArray(masterUsersData) ? masterUsersData : [])
        .filter((u: any) => (u.type || '').toLowerCase() === 'hospital' || u.hasHospitalAccess)
        .map((u: any) => {
          const statusStr = (u.status || '').toLowerCase();
          let status: Hospital['status'] = 'pending';
          if (statusStr === 'active') status = 'approved';
          else if (statusStr === 'in_review') status = 'in_review';
          else if (statusStr === 'rejected' || statusStr === 'banned') status = 'rejected';

          const hospitalDetails = u.hospitalDetails?.hospital || {};
          const checklistItems = generateChecklistItemsFromMasterUser(u);
          const completedSteps = checklistItems.filter(c => c.completed).length;

          return {
            id: u.id,
            name: hospitalDetails.name || u.firstName || 'Unknown Hospital',
            email: hospitalDetails.email || u.email || '',
            phone: hospitalDetails.phone || u.phone,
            adminName: `${u.firstName || ''} ${u.lastName || ''}`.trim(),
            adminEmail: u.email || '',
            type: hospitalDetails.type || 'General',
            registrationNumber: hospitalDetails.registrationNumber,
            accreditation: hospitalDetails.accreditation,
            status,
            onboardingStep: completedSteps,
            totalSteps: defaultChecklistTemplate.length,
            location: u.addressDetails?.city && u.addressDetails?.country
              ? `${u.addressDetails.city}, ${u.addressDetails.country}`
              : u.addressDetails?.country || u.addressDetails?.city,
            createdAt: u.createdAt || new Date().toISOString(),
            updatedAt: u.updatedAt,
            credentials: generateCredentialsFromMasterUser(u),
            checklistItems,
          };
        });

      // Deduplicate by email
      const emailSet = new Set<string>();
      const allHospitals: Hospital[] = [];

      for (const hospital of [...providerHospitals, ...masterUserHospitals]) {
        const key = hospital.email.toLowerCase();
        if (key && !emailSet.has(key)) {
          emailSet.add(key);
          allHospitals.push(hospital);
        } else if (!key) {
          allHospitals.push(hospital);
        }
      }

      setHospitals(allHospitals);
    } catch (error) {
      console.error('Failed to fetch hospitals:', error);
      toast.error('Failed to load hospitals');
    } finally {
      setIsLoading(false);
    }
  };

  const generateChecklistItems = (provider: any): ChecklistItem[] => {
    return defaultChecklistTemplate.map((template, index) => {
      let completed = false;

      switch (template.step) {
        case 1: completed = !!(provider.name && provider.email); break;
        case 2: completed = !!provider.facilities?.registrationNumber; break;
        case 3: completed = provider.accreditations?.length > 0; break;
        case 4: completed = !!provider.facilities?.taxId; break;
        case 5: completed = !!(provider.facilities?.totalBeds || provider.facilities?.icuBeds); break;
        case 6: completed = !!(provider.facilities?.numberOfDoctors || provider.facilities?.numberOfNurses); break;
        case 7: completed = provider.specialties?.length > 0; break;
        case 8: completed = false; break;
        case 9: completed = false; break;
        case 10: completed = provider.status === 'active'; break;
      }

      return {
        id: `${provider.id}-step-${index + 1}`,
        hospitalId: provider.id,
        ...template,
        completed,
        completedAt: completed ? provider.updatedAt : undefined,
      };
    });
  };

  const generateChecklistItemsFromMasterUser = (user: any): ChecklistItem[] => {
    const h = user.hospitalDetails || {};
    const hospital = h.hospital || {};
    const infrastructure = h.infrastructure || {};
    const staff = h.staff || {};
    const services = h.services || {};

    return defaultChecklistTemplate.map((template, index) => {
      let completed = false;

      switch (template.step) {
        case 1: completed = !!(hospital.name && hospital.email); break;
        case 2: completed = !!hospital.registrationNumber; break;
        case 3: completed = !!hospital.accreditation; break;
        case 4: completed = !!hospital.taxId; break;
        case 5: completed = !!(infrastructure.totalBeds || infrastructure.icuBeds); break;
        case 6: completed = !!(staff.doctors || staff.nurses); break;
        case 7: completed = !!(h.specialties?.length > 0 || Object.values(services).some(v => v)); break;
        case 8: completed = false; break;
        case 9: completed = false; break;
        case 10: completed = user.status === 'active'; break;
      }

      return {
        id: `${user.id}-step-${index + 1}`,
        hospitalId: user.id,
        ...template,
        completed,
        completedAt: completed ? user.updatedAt : undefined,
      };
    });
  };

  const generateCredentials = (provider: any): Credential[] => {
    const credentials: Credential[] = [];

    if (provider.facilities?.registrationNumber) {
      credentials.push({
        id: `${provider.id}-reg`,
        hospitalId: provider.id,
        type: 'registration',
        name: 'Hospital Registration Certificate',
        status: provider.verified ? 'verified' : 'pending',
        uploadedAt: provider.createdAt,
      });
    }

    if (provider.accreditations?.length > 0) {
      provider.accreditations.forEach((acc: any, index: number) => {
        credentials.push({
          id: `${provider.id}-acc-${index}`,
          hospitalId: provider.id,
          type: 'accreditation',
          name: `${acc.type || 'Accreditation'} Certificate`,
          status: provider.verified ? 'verified' : 'pending',
          uploadedAt: provider.createdAt,
        });
      });
    }

    if (provider.facilities?.taxId) {
      credentials.push({
        id: `${provider.id}-tax`,
        hospitalId: provider.id,
        type: 'tax',
        name: 'Tax Registration Document',
        status: provider.verified ? 'verified' : 'pending',
        uploadedAt: provider.createdAt,
      });
    }

    return credentials;
  };

  const generateCredentialsFromMasterUser = (user: any): Credential[] => {
    const credentials: Credential[] = [];
    const hospital = user.hospitalDetails?.hospital || {};

    if (hospital.registrationNumber) {
      credentials.push({
        id: `${user.id}-reg`,
        hospitalId: user.id,
        type: 'registration',
        name: 'Hospital Registration Certificate',
        status: user.status === 'active' ? 'verified' : 'pending',
        uploadedAt: user.createdAt,
      });
    }

    if (hospital.accreditation) {
      credentials.push({
        id: `${user.id}-acc`,
        hospitalId: user.id,
        type: 'accreditation',
        name: `${hospital.accreditation} Certificate`,
        status: user.status === 'active' ? 'verified' : 'pending',
        uploadedAt: user.createdAt,
      });
    }

    if (hospital.taxId) {
      credentials.push({
        id: `${user.id}-tax`,
        hospitalId: user.id,
        type: 'tax',
        name: 'Tax Registration Document',
        status: user.status === 'active' ? 'verified' : 'pending',
        uploadedAt: user.createdAt,
      });
    }

    return credentials;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchHospitals();
    setIsRefreshing(false);
    toast.success('Data refreshed successfully');
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const filteredHospitals = hospitals.filter(hospital => {
    const matchesSearch = searchQuery === '' ||
      hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.adminName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || hospital.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredHospitals.length / itemsPerPage);
  const paginatedHospitals = filteredHospitals.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, activeTab]);

  const counts = {
    total: hospitals.length,
    pending: hospitals.filter(h => h.status === 'pending').length,
    inReview: hospitals.filter(h => h.status === 'in_review').length,
    approved: hospitals.filter(h => h.status === 'approved').length,
    rejected: hospitals.filter(h => h.status === 'rejected').length,
  };

  const pendingCredentials = hospitals.reduce((acc, h) => {
    return acc + (h.credentials?.filter(c => c.status === 'pending').length || 0);
  }, 0);

  const handleHospitalAction = async (action: string, hospital: Hospital) => {
    setShowActionMenu(null);

    switch (action) {
      case 'view':
        setSelectedHospital(hospital);
        setShowHospitalModal(true);
        break;
      case 'approve': {
        try {
          await apiClient.patch(`/auth/users/${hospital.id}/status`, { status: 'active' });
          toast.success(`${hospital.name} has been approved`);
          setHospitals(prev => prev.map(h => h.id === hospital.id ? { ...h, status: 'approved' } : h));
        } catch (error) {
          console.error('Failed to approve hospital:', error);
          toast.error('Failed to approve hospital');
        }
        break;
      }
      case 'reject': {
        try {
          await apiClient.patch(`/auth/users/${hospital.id}/status`, { status: 'inactive' });
          toast.error(`${hospital.name} has been rejected`);
          setHospitals(prev => prev.map(h => h.id === hospital.id ? { ...h, status: 'rejected' } : h));
        } catch (error) {
          console.error('Failed to reject hospital:', error);
          toast.error('Failed to reject hospital');
        }
        break;
      }
      case 'start_review': {
        try {
          await apiClient.patch(`/auth/users/${hospital.id}/status`, { status: 'pending' });
          toast.info(`Started review for ${hospital.name}`);
          setHospitals(prev => prev.map(h => h.id === hospital.id ? { ...h, status: 'in_review' } : h));
        } catch (error) {
          console.error('Failed to start review:', error);
          toast.error('Failed to start review');
        }
        break;
      }
    }
  };

  const handleCredentialAction = async (action: string, credential: Credential) => {
    const hospital = hospitals.find(h => h.id === credential.hospitalId);
    if (!hospital) return;

    switch (action) {
      case 'verify':
        toast.success(`${credential.name} has been verified`);
        setHospitals(prev => prev.map(h => {
          if (h.id === credential.hospitalId) {
            return {
              ...h,
              credentials: h.credentials?.map(c => c.id === credential.id ? { ...c, status: 'verified' as const } : c)
            };
          }
          return h;
        }));
        break;
      case 'reject':
        toast.error(`${credential.name} has been rejected`);
        setHospitals(prev => prev.map(h => {
          if (h.id === credential.hospitalId) {
            return {
              ...h,
              credentials: h.credentials?.map(c => c.id === credential.id ? { ...c, status: 'rejected' as const } : c)
            };
          }
          return h;
        }));
        break;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getProgressPercentage = (hospital: Hospital) => {
    return Math.round((hospital.onboardingStep / hospital.totalSteps) * 100);
  };

  const StatusBadge = ({ status }: { status: keyof typeof statusConfig }) => {
    const config = statusConfig[status];
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${config.bgLight} ${config.bgDark} ${config.textColor}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`}></span>
        {config.label}
      </span>
    );
  };

  const CredentialStatusBadge = ({ status }: { status: keyof typeof credentialStatusConfig }) => {
    const config = credentialStatusConfig[status];
    return (
      <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded ${config.bgLight} ${config.bgDark} ${config.textColor}`}>
        {config.label}
      </span>
    );
  };

  const ProgressBar = ({ percentage }: { percentage: number }) => (
    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
      <div
        className={`h-2 rounded-full transition-all ${
          percentage === 100 ? 'bg-emerald-500' : percentage >= 50 ? 'bg-blue-500' : 'bg-amber-500'
        }`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-emerald-200 dark:border-emerald-900"></div>
            <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading hospitals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Hospital Onboarding</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage hospital registration and verification process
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
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Hospitals</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.total}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.pending}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">In Review</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.inReview}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
              <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Approved</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{counts.approved}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Credentials</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{pendingCredentials}</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center">
              <Shield className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-100 dark:border-emerald-900/30 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-100 dark:border-emerald-900/30">
          <nav className="flex px-4" aria-label="Tabs">
            {[
              { id: 'pipeline', label: 'Onboarding Pipeline', count: counts.total, icon: ClipboardList },
              { id: 'credentials', label: 'Credential Review', count: pendingCredentials, icon: Shield },
              { id: 'decisions', label: 'Approve/Reject', count: counts.pending + counts.inReview, icon: FileCheck },
              { id: 'checklist', label: 'Onboarding Checklist', icon: ListChecks },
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
        <div className="p-4 border-b border-gray-100 dark:border-emerald-900/30">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by hospital name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0a1a0f] border-0 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as PipelineStatus)}
                className="px-3 py-2.5 text-sm bg-white dark:bg-[#0a1a0f] border border-gray-200 dark:border-emerald-900/50 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900 dark:text-white cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_review">In Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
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
        {activeTab === 'pipeline' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-emerald-900/10">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Hospital</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Applied</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                {paginatedHospitals.length > 0 ? (
                  paginatedHospitals.map((hospital) => (
                    <tr key={hospital.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{hospital.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{hospital.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={hospital.status} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="w-32">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{hospital.onboardingStep}/{hospital.totalSteps}</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{getProgressPercentage(hospital)}%</span>
                          </div>
                          <ProgressBar percentage={getProgressPercentage(hospital)} />
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        {hospital.location ? (
                          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                            <MapPin className="h-3.5 w-3.5" />
                            <span className="truncate max-w-[150px]">{hospital.location}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="text-sm text-gray-500 dark:text-gray-400">{formatDate(hospital.createdAt)}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="relative" ref={showActionMenu === hospital.id ? actionMenuRef : null}>
                          <button
                            onClick={() => setShowActionMenu(showActionMenu === hospital.id ? null : hospital.id)}
                            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                          {showActionMenu === hospital.id && (
                            <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-[#0f2518] rounded-lg shadow-lg border border-gray-200 dark:border-emerald-900/50 z-20 py-1">
                              <button
                                onClick={() => handleHospitalAction('view', hospital)}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                              >
                                <Eye className="h-4 w-4" />
                                View Details
                              </button>
                              {hospital.status === 'pending' && (
                                <button
                                  onClick={() => handleHospitalAction('start_review', hospital)}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                >
                                  <FileText className="h-4 w-4" />
                                  Start Review
                                </button>
                              )}
                              {(hospital.status === 'pending' || hospital.status === 'in_review') && (
                                <>
                                  <div className="border-t border-gray-100 dark:border-emerald-900/30 my-1"></div>
                                  <button
                                    onClick={() => handleHospitalAction('approve', hospital)}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 dark:text-emerald-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleHospitalAction('reject', hospital)}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-emerald-900/30"
                                  >
                                    <XCircle className="h-4 w-4" />
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
                          <Building2 className="h-6 w-6 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">No hospitals found</p>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'credentials' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {hospitals.flatMap(h => (h.credentials || []).map(c => ({ ...c, hospitalName: h.name }))).filter(c => c.status === 'pending' || statusFilter === 'all').length > 0 ? (
              hospitals.flatMap(h => (h.credentials || []).map(c => ({ ...c, hospitalName: h.name }))).map((credential) => (
                <div key={credential.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{credential.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{credential.hospitalName} • Uploaded {formatDate(credential.uploadedAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CredentialStatusBadge status={credential.status} />
                      {credential.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleCredentialAction('verify', credential)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                            title="Verify"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleCredentialAction('reject', credential)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-base font-medium text-gray-900 dark:text-white">No credentials to review</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">All credentials have been reviewed.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'decisions' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {filteredHospitals.filter(h => h.status === 'pending' || h.status === 'in_review').length > 0 ? (
              filteredHospitals.filter(h => h.status === 'pending' || h.status === 'in_review').map((hospital) => (
                <div key={hospital.id} className="p-4 hover:bg-gray-50 dark:hover:bg-emerald-900/10 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{hospital.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {hospital.type} • {hospital.location || 'Location not specified'}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge status={hospital.status} />
                          <span className="text-xs text-gray-400">Applied {formatDate(hospital.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleHospitalAction('view', hospital)}
                        className="px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-emerald-900/30 hover:bg-gray-200 dark:hover:bg-emerald-900/50 rounded-lg transition-colors"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => handleHospitalAction('approve', hospital)}
                        className="px-3 py-1.5 text-sm text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleHospitalAction('reject', hospital)}
                        className="px-3 py-1.5 text-sm text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                  <FileCheck className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-base font-medium text-gray-900 dark:text-white">No pending decisions</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">All hospitals have been reviewed.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'checklist' && (
          <div className="divide-y divide-gray-100 dark:divide-emerald-900/30">
            {paginatedHospitals.length > 0 ? (
              paginatedHospitals.map((hospital) => (
                <div key={hospital.id} className="p-4">
                  <button
                    onClick={() => setExpandedChecklist(expandedChecklist === hospital.id ? null : hospital.id)}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{hospital.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {hospital.onboardingStep} of {hospital.totalSteps} steps completed
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-32 hidden sm:block">
                        <ProgressBar percentage={getProgressPercentage(hospital)} />
                      </div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{getProgressPercentage(hospital)}%</span>
                      {expandedChecklist === hospital.id ? (
                        <ChevronUp className="h-5 w-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </button>

                  {expandedChecklist === hospital.id && (
                    <div className="mt-4 ml-14 space-y-2">
                      {hospital.checklistItems?.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-start gap-3 p-3 rounded-lg ${
                            item.completed
                              ? 'bg-emerald-50 dark:bg-emerald-900/20'
                              : 'bg-gray-50 dark:bg-gray-800/50'
                          }`}
                        >
                          {item.completed ? (
                            <CheckSquare className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <Square className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className={`text-sm font-medium ${
                                item.completed ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300'
                              }`}>
                                Step {item.step}: {item.title}
                              </p>
                              {item.required && (
                                <span className="px-1.5 py-0.5 text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded">
                                  Required
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</p>
                            {item.completed && item.completedAt && (
                              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                                Completed on {formatDate(item.completedAt)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                  <ListChecks className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-base font-medium text-gray-900 dark:text-white">No hospitals found</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filters.</p>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (activeTab === 'pipeline' || activeTab === 'checklist') && (
          <div className="px-4 py-3 border-t border-gray-100 dark:border-emerald-900/30 flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing <span className="font-medium text-gray-700 dark:text-gray-300">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-medium text-gray-700 dark:text-gray-300">{Math.min(currentPage * itemsPerPage, filteredHospitals.length)}</span> of{' '}
              <span className="font-medium text-gray-700 dark:text-gray-300">{filteredHospitals.length}</span> results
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
      </div>

      {/* Hospital Details Modal */}
      {showHospitalModal && selectedHospital && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
              onClick={() => setShowHospitalModal(false)}
            ></div>
            <div className="relative bg-white dark:bg-[#0f2518] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 dark:border-emerald-900/50">
              {/* Modal Header */}
              <div className="relative px-6 pt-6 pb-4 border-b border-gray-100 dark:border-emerald-900/30">
                <button
                  onClick={() => setShowHospitalModal(false)}
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                    <Building2 className="h-7 w-7 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{selectedHospital.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-500 dark:text-gray-400">{selectedHospital.type}</span>
                      <span className="mx-1 text-gray-300 dark:text-gray-600">•</span>
                      <StatusBadge status={selectedHospital.status} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
                <div className="space-y-4">
                  {/* Progress */}
                  <div className="p-4 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Onboarding Progress</span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{getProgressPercentage(selectedHospital)}%</span>
                    </div>
                    <ProgressBar percentage={getProgressPercentage(selectedHospital)} />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      {selectedHospital.onboardingStep} of {selectedHospital.totalSteps} steps completed
                    </p>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Hospital Email</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedHospital.email}</p>
                      </div>
                    </div>
                    {selectedHospital.phone && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedHospital.phone}</p>
                        </div>
                      </div>
                    )}
                    {selectedHospital.location && (
                      <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Location</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedHospital.location}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Applied On</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDate(selectedHospital.createdAt)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Admin Information */}
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">Admin Contact</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{selectedHospital.adminName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{selectedHospital.adminEmail}</p>
                  </div>

                  {/* Credentials */}
                  {selectedHospital.credentials && selectedHospital.credentials.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Uploaded Credentials</h4>
                      <div className="space-y-2">
                        {selectedHospital.credentials.map((cred) => (
                          <div key={cred.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-700 dark:text-gray-300">{cred.name}</span>
                            </div>
                            <CredentialStatusBadge status={cred.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-100 dark:border-emerald-900/30 flex gap-3">
                {(selectedHospital.status === 'pending' || selectedHospital.status === 'in_review') && (
                  <>
                    <button
                      onClick={() => { handleHospitalAction('approve', selectedHospital); setShowHospitalModal(false); }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve Hospital
                    </button>
                    <button
                      onClick={() => { handleHospitalAction('reject', selectedHospital); setShowHospitalModal(false); }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-900/30 dark:hover:bg-red-900/50 rounded-lg transition-colors"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => setShowHospitalModal(false)}
                  className={`${(selectedHospital.status === 'pending' || selectedHospital.status === 'in_review') ? '' : 'flex-1'} px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-emerald-900/30 hover:bg-gray-200 dark:hover:bg-emerald-900/50 rounded-lg transition-colors`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
