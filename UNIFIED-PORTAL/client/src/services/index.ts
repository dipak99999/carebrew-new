// Export all services
export * from './auth.service';
export * from './health-wallet.service';
export * from './find-care.service';
export * from './treatments.service';
export * from './menus.service';

// Re-export API client for direct use if needed
export { apiClient } from '@/lib/api-client';
