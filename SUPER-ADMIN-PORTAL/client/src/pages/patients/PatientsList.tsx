import { useState, useEffect } from 'react';
import { patientsService } from '@/services/patients.service';
import { Patient } from '@/types';
import { formatDate } from '@/lib/utils';
import { Search, Filter, Download, RefreshCw, UserCheck, UserX } from 'lucide-react';
import { toast } from 'sonner';

export function PatientsList() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchPatients = async () => {
    setIsLoading(true);
    try {
      const response = await patientsService.getAll({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      // response = { data: [...patients], total, page, limit, totalPages }
      const list = Array.isArray(response?.data) ? response.data : [];
      setPatients(list);
      setTotalPages(response?.totalPages || 1);
    } catch (error) {
      toast.error('Failed to load patients');
      setPatients([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [page, statusFilter]);

  const handleSearch = () => {
    setPage(1);
    fetchPatients();
  };

  const handleStatusChange = async (patientId: string, newStatus: string) => {
    try {
      await patientsService.updateStatus(patientId, newStatus);
      toast.success('Patient status updated successfully');
      fetchPatients();
    } catch (error) {
      toast.error('Failed to update patient status');
    }
  };

  const handleResetPassword = async (patientId: string) => {
    try {
      const result = await patientsService.resetPassword(patientId);
      toast.success(`Password reset! New password: ${result.newPassword}`);
    } catch (error) {
      toast.error('Failed to reset password');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-400',
      inactive: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-400',
      suspended: 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-400',
      pending: 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-400',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Patients</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Manage all patient accounts</p>
        </div>
        <button
          onClick={fetchPatients}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-4 py-2 text-white shadow-lg shadow-emerald-500/20 transition-all"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] shadow-sm">
        <div className="border-b border-gray-200 dark:border-emerald-900/50 p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full rounded-lg border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] pl-10 pr-4 py-2 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>
              <button
                onClick={handleSearch}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 transition-colors"
              >
                Search
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-emerald-900/50 px-4 py-2 hover:bg-gray-50 dark:hover:bg-emerald-900/30 text-gray-700 dark:text-gray-300 transition-colors"
              >
                <Filter className="h-4 w-4" />
                Filters
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-emerald-900/50 px-4 py-2 hover:bg-gray-50 dark:hover:bg-emerald-900/30 text-gray-700 dark:text-gray-300 transition-colors">
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-900 dark:text-white"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-500 border-r-transparent"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading patients...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-emerald-900/20">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Patient
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Country
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-emerald-900/30 bg-white dark:bg-[#0f2518]">
                  {patients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/20 transition-colors">
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {patient.firstName} {patient.lastName}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">{patient.email}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">{patient.phone}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">{patient.country}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusBadge(patient.status)}`}>
                          {patient.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(patient.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          {patient.status === 'active' ? (
                            <button
                              onClick={() => handleStatusChange(patient.id, 'suspended')}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                              title="Suspend"
                            >
                              <UserX className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange(patient.id, 'active')}
                              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300"
                              title="Activate"
                            >
                              <UserCheck className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleResetPassword(patient.id)}
                            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 text-xs"
                          >
                            Reset Password
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {patients.length === 0 && (
              <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                No patients found
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-200 dark:border-emerald-900/50 px-6 py-4">
                <div className="text-sm text-gray-700 dark:text-gray-400">
                  Page {page} of {totalPages}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="rounded-lg border border-gray-300 dark:border-emerald-900/50 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-emerald-900/30 disabled:cursor-not-allowed disabled:opacity-50 text-gray-700 dark:text-gray-300 transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="rounded-lg border border-gray-300 dark:border-emerald-900/50 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-emerald-900/30 disabled:cursor-not-allowed disabled:opacity-50 text-gray-700 dark:text-gray-300 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
