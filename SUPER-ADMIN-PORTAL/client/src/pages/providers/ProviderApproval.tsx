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
          <h1 className="text-3xl font-bold text-gray-900">Provider Approval</h1>
          <p className="mt-2 text-gray-600">Review and approve provider registrations</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            <span className="font-semibold">{providers.length}</span> pending approval
          </div>
          <button
            onClick={fetchPendingProviders}
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading pending providers...</p>
          </div>
        </div>
      ) : providers.length === 0 ? (
        <div className="rounded-lg border bg-white p-12 text-center shadow-sm">
          <Building2 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">No pending providers</h3>
          <p className="mt-2 text-gray-600">All provider applications have been reviewed.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <div key={provider.id} className="rounded-lg border bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-blue-100 p-3">
                      <Building2 className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{provider.name}</h3>
                      <span className="inline-block rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800 mt-1">
                        {provider.type}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    <span>{provider.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{provider.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span>{provider.country}</span>
                  </div>
                </div>

                <div className="mt-4 text-xs text-gray-500">
                  Applied on {formatDate(provider.createdAt)}
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedProvider(provider);
                      setShowApproveModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setSelectedProvider(provider);
                      setShowRejectModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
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
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Approve Provider</h3>
            <p className="mt-2 text-sm text-gray-600">
              You are about to approve <span className="font-semibold">{selectedProvider.name}</span>.
            </p>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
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
                className="flex-1 rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                className="flex-1 rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700"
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
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Reject Provider</h3>
            <p className="mt-2 text-sm text-gray-600">
              Please provide a reason for rejecting <span className="font-semibold">{selectedProvider.name}</span>.
            </p>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">Reason for Rejection *</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                placeholder="e.g., Invalid credentials, incomplete documents..."
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">Additional Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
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
                className="flex-1 rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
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
