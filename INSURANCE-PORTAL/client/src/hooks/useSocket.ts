import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Custom hook to listen for WebSocket events
export function useSocketEvents() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Listen for notification events
    const handleNotification = (event: CustomEvent) => {
      const data = event.detail;
      toast.info(data.title || 'New notification', {
        description: data.message,
      });
    };

    // Listen for claim update events
    const handleClaimUpdate = (event: CustomEvent) => {
      const data = event.detail;
      toast.success('Claim Updated', {
        description: `Claim ${data.claimId} status changed to ${data.status}`,
      });
    };

    // Listen for fraud alert events
    const handleFraudAlert = (event: CustomEvent) => {
      const data = event.detail;
      toast.error('Fraud Alert', {
        description: data.description || 'New fraud alert detected',
      });
    };

    // Listen for payment update events
    const handlePaymentUpdate = (event: CustomEvent) => {
      const data = event.detail;
      toast.success('Payment Processed', {
        description: `Payment ${data.paymentId} has been processed`,
      });
    };

    // Listen for document upload events
    const handleDocumentUpload = (event: CustomEvent) => {
      const data = event.detail;
      toast.info('Document Uploaded', {
        description: `New document uploaded for claim ${data.claimId}`,
      });
    };

    // Add event listeners
    window.addEventListener('socket:notification', handleNotification as EventListener);
    window.addEventListener('socket:claim_update', handleClaimUpdate as EventListener);
    window.addEventListener('socket:fraud_alert', handleFraudAlert as EventListener);
    window.addEventListener('socket:payment_update', handlePaymentUpdate as EventListener);
    window.addEventListener('socket:document_upload', handleDocumentUpload as EventListener);

    // Cleanup
    return () => {
      window.removeEventListener('socket:notification', handleNotification as EventListener);
      window.removeEventListener('socket:claim_update', handleClaimUpdate as EventListener);
      window.removeEventListener('socket:fraud_alert', handleFraudAlert as EventListener);
      window.removeEventListener('socket:payment_update', handlePaymentUpdate as EventListener);
      window.removeEventListener('socket:document_upload', handleDocumentUpload as EventListener);
    };
  }, [queryClient]);
}
