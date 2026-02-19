import { useState, useEffect } from 'react';
import { providersService } from '@/services/providers.service';
import { Provider } from '@/types';
import { formatDate } from '@/lib/utils';
import { CheckCircle, XCircle, RefreshCw, Building2, Mail, Phone, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export function ProviderApproval() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const fetchPendingProviders = async () => {
    setIsLoading(true);
    try {
      const data = await providersService.getPending();
      setProviders(data);
    } catch (error) {
      toast.error('Failed to load pending providers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProviders();
  }, []);

  const handleApprove = async () => {
    if (!selectedProvider) return;

    try {
      await providersService.approve(selectedProvider.id, notes);
      toast.success('Provider approved successfully!');
      setShowApproveModal(false);
      setSelectedProvider(null);
      setNotes('');
      fetchPendingProviders();
    } catch (error) {
      toast.error('Failed to approve provider');
    }
  };

  const handleReject = async () => {
    if (!selectedProvider || !rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      await providersService.reject(selectedProvider.id, rejectReason, notes);
      toast.success('Provider rejected');
      setShowRejectModal(false);
      setSelectedProvider(null);
      setRejectReason('');
      setNotes('');
      fetchPendingProviders();
    } catch (error) {
      toast.error('Failed to reject provider');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Provider Approval</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Review and approve provider registrations</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-semibold text-gray-900 dark:text-white">{providers.length}</span> pending approval
          </div>
          <button
            onClick={fetchPendingProviders}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-4 py-2 text-white shadow-lg shadow-emerald-500/20 transition-all"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-500 border-r-transparent"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading pending providers...</p>
          </div>
        </div>
      ) : providers.length === 0 ? (
        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] p-12 text-center shadow-sm">
          <Building2 className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">No pending providers</h3>
          <p className="mt-2 text-gray-600 dark:text-gray-400">All provider applications have been reviewed.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <div key={provider.id} className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] shadow-sm hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/50 p-3">
                      <Building2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{provider.name}</h3>
                      <span className="inline-block rounded-full bg-yellow-100 dark:bg-yellow-900/50 px-2 py-1 text-xs font-semibold text-yellow-800 dark:text-yellow-400 mt-1">
                        {provider.type}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="h-4 w-4" />
                    <span>{provider.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Phone className="h-4 w-4" />
                    <span>{provider.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4" />
                    <span>{provider.country}</span>
                  </div>
                </div>

                <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                  Applied on {formatDate(provider.createdAt)}
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedProvider(provider);
                      setShowApproveModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 transition-colors"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setSelectedProvider(provider);
                      setShowRejectModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 transition-colors"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Approve Modal */}
      {showApproveModal && selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#0f2518] p-6 shadow-xl border dark:border-emerald-900/50">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Approve Provider</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              You are about to approve <span className="font-semibold text-gray-900 dark:text-white">{selectedProvider.name}</span>.
            </p>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Add any notes about this approval..."
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setSelectedProvider(null);
                  setNotes('');
                }}
                className="flex-1 rounded-lg border border-gray-300 dark:border-emerald-900/50 px-4 py-2 hover:bg-gray-50 dark:hover:bg-emerald-900/30 text-gray-700 dark:text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 transition-colors"
              >
                Approve Provider
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#0f2518] p-6 shadow-xl border dark:border-emerald-900/50">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Reject Provider</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Please provide a reason for rejecting <span className="font-semibold text-gray-900 dark:text-white">{selectedProvider.name}</span>.
            </p>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reason for Rejection *</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                required
                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="e.g., Invalid credentials, incomplete documents..."
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Additional Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Any additional information..."
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedProvider(null);
                  setRejectReason('');
                  setNotes('');
                }}
                className="flex-1 rounded-lg border border-gray-300 dark:border-emerald-900/50 px-4 py-2 hover:bg-gray-50 dark:hover:bg-emerald-900/30 text-gray-700 dark:text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 transition-colors"
              >
                Reject Provider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
