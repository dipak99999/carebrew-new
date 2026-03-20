import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/lib/api';

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => dashboardService.getStats(),
    refetchInterval: 60000, // Refetch every minute
  });
};
