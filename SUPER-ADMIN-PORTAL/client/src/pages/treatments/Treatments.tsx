import { useState, useEffect } from 'react';
import {
  Stethoscope,
  Search,
  Filter,
  RefreshCw,
  Download,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  User,
  Building2,
  MapPin,
  Calendar,
  TrendingUp,
  Activity,
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface Treatment {
  id: string;
  treatmentName: string;
  specialty: string;
  country: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  estimatedCost: number;
  currency: string;
  createdAt: string;
  patientFirstName: string;
  patientLastName: string;
  providerName: string;
  description?: string;
}

interface TreatmentStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  totalRevenue: number;
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', icon: Clock, color: 'yellow', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30', textColor: 'text-yellow-800 dark:text-yellow-400' },
  in_progress: { label: 'In Progress', icon: Activity, color: 'blue', bgColor: 'bg-blue-100 dark:bg-blue-900/30', textColor: 'text-blue-800 dark:text-blue-400' },
  completed: { label: 'Completed', icon: CheckCircle, color: 'green', bgColor: 'bg-green-100 dark:bg-green-900/30', textColor: 'text-green-800 dark:text-green-400' },
  cancelled: { label: 'Cancelled', icon: XCircle, color: 'red', bgColor: 'bg-red-100 dark:bg-red-900/30', textColor: 'text-red-800 dark:text-red-400' },
};

export function Treatments() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [stats, setStats] = useState<TreatmentStats>({ total: 0, pending: 0, inProgress: 0, completed: 0, cancelled: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedTreatment, setSelectedTreatment] = useState<Treatment | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchTreatments();
  }, []);

  const fetchTreatments = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/treatments');
      const data = response.data || [];
      setTreatments(data);

      // Calculate stats
      const calculatedStats = data.reduce((acc: TreatmentStats, t: Treatment) => {
        acc.total++;
        if (t.status === 'pending') acc.pending++;
        else if (t.status === 'in_progress') acc.inProgress++;
        else if (t.status === 'completed') acc.completed++;
        else if (t.status === 'cancelled') acc.cancelled++;
        acc.totalRevenue += t.estimatedCost || 0;
        return acc;
      }, { total: 0, pending: 0, inProgress: 0, completed: 0, cancelled: 0, totalRevenue: 0 });

      setStats(calculatedStats);
    } catch (error) {
      console.error('Error fetching treatments:', error);
      // Mock data for demonstration
      const mockTreatments: Treatment[] = [
        { id: '1', treatmentName: 'Knee Replacement Surgery', specialty: 'Orthopedics', country: 'India', status: 'in_progress', estimatedCost: 12000, currency: 'USD', createdAt: '2024-03-15', patientFirstName: 'John', patientLastName: 'Doe', providerName: 'Apollo Hospitals' },
        { id: '2', treatmentName: 'Cardiac Bypass', specialty: 'Cardiology', country: 'Thailand', status: 'pending', estimatedCost: 25000, currency: 'USD', createdAt: '2024-03-18', patientFirstName: 'Jane', patientLastName: 'Smith', providerName: 'Bumrungrad Hospital' },
        { id: '3', treatmentName: 'Dental Implants', specialty: 'Dentistry', country: 'Mexico', status: 'completed', estimatedCost: 3500, currency: 'USD', createdAt: '2024-03-10', patientFirstName: 'Mike', patientLastName: 'Johnson', providerName: 'Dental Solutions' },
        { id: '4', treatmentName: 'IVF Treatment', specialty: 'Fertility', country: 'Spain', status: 'in_progress', estimatedCost: 8000, currency: 'EUR', createdAt: '2024-03-12', patientFirstName: 'Sarah', patientLastName: 'Williams', providerName: 'IVI Clinic' },
        { id: '5', treatmentName: 'Hair Transplant', specialty: 'Cosmetic', country: 'Turkey', status: 'completed', estimatedCost: 4500, currency: 'USD', createdAt: '2024-03-08', patientFirstName: 'David', patientLastName: 'Brown', providerName: 'Este Hair Clinic' },
        { id: '6', treatmentName: 'Cataract Surgery', specialty: 'Ophthalmology', country: 'India', status: 'pending', estimatedCost: 2500, currency: 'USD', createdAt: '2024-03-20', patientFirstName: 'Emily', patientLastName: 'Davis', providerName: 'Sankara Eye Hospital' },
        { id: '7', treatmentName: 'Spine Surgery', specialty: 'Orthopedics', country: 'Germany', status: 'cancelled', estimatedCost: 35000, currency: 'EUR', createdAt: '2024-03-05', patientFirstName: 'Robert', patientLastName: 'Miller', providerName: 'Schön Klinik' },
      ];
      setTreatments(mockTreatments);
      setStats({
        total: 7,
        pending: 2,
        inProgress: 2,
        completed: 2,
        cancelled: 1,
        totalRevenue: 90500,
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredTreatments = treatments.filter(t => {
    const matchesSearch =
      t.treatmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.patientFirstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.patientLastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginatedTreatments = filteredTreatments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredTreatments.length / itemsPerPage);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: { title: string; value: string | number; icon: any; color: string; subtitle?: string }) => (
    <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-${color}-100 dark:bg-${color}-900/30 flex items-center justify-center`}>
          <Icon className={`h-6 w-6 text-${color}-600 dark:text-${color}-400`} />
        </div>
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
            <Stethoscope className="h-7 w-7 text-emerald-600" />
            Treatments
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage and monitor all treatment requests across the platform
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchTreatments}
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Treatments" value={stats.total} icon={Stethoscope} color="emerald" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="yellow" />
        <StatCard title="In Progress" value={stats.inProgress} icon={Activity} color="blue" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="green" />
        <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue, 'USD')} icon={DollarSign} color="purple" subtitle="Estimated" />
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search treatments, patients, providers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-emerald-900/20 border border-gray-300 dark:border-emerald-900/50 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-gray-50 dark:bg-emerald-900/20 border border-gray-300 dark:border-emerald-900/50 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Treatments Table */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-emerald-900/20">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Treatment</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Provider</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Cost</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-emerald-900/30">
              {paginatedTreatments.map((treatment) => {
                const statusConfig = STATUS_CONFIG[treatment.status];
                const StatusIcon = statusConfig.icon;
                return (
                  <tr key={treatment.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/20 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{treatment.treatmentName}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{treatment.specialty}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                          <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-gray-900 dark:text-white">{treatment.patientFirstName} {treatment.patientLastName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900 dark:text-white">{treatment.providerName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-300">{treatment.country}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(treatment.estimatedCost, treatment.currency)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Calendar className="h-4 w-4" />
                        {formatDate(treatment.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedTreatment(treatment)}
                        className="p-2 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-emerald-900/30 flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredTreatments.length)} of {filteredTreatments.length} treatments
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-emerald-900/20 border border-gray-300 dark:border-emerald-900/50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-emerald-900/30"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-emerald-900/20 border border-gray-300 dark:border-emerald-900/50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-emerald-900/30"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {filteredTreatments.length === 0 && (
          <div className="px-6 py-12 text-center">
            <Stethoscope className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No treatments found</p>
          </div>
        )}
      </div>

      {/* Treatment Detail Modal */}
      {selectedTreatment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#0f2518] rounded-2xl border border-gray-200 dark:border-emerald-900/50 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-emerald-900/30">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Treatment Details</h2>
                <button
                  onClick={() => setSelectedTreatment(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Treatment Name</label>
                  <p className="mt-1 text-gray-900 dark:text-white font-medium">{selectedTreatment.treatmentName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Specialty</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedTreatment.specialty}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Patient</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedTreatment.patientFirstName} {selectedTreatment.patientLastName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Provider</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedTreatment.providerName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Location</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedTreatment.country}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Estimated Cost</label>
                  <p className="mt-1 text-gray-900 dark:text-white font-semibold">{formatCurrency(selectedTreatment.estimatedCost, selectedTreatment.currency)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</label>
                  <div className="mt-1">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[selectedTreatment.status].bgColor} ${STATUS_CONFIG[selectedTreatment.status].textColor}`}>
                      {STATUS_CONFIG[selectedTreatment.status].label}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Created Date</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{formatDate(selectedTreatment.createdAt)}</p>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 dark:border-emerald-900/30 flex justify-end gap-3">
              <button
                onClick={() => setSelectedTreatment(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-emerald-900/20 border border-gray-300 dark:border-emerald-900/50 rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/30"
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
