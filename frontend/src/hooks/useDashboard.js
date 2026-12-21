import { useQuery } from '@tanstack/react-query';
import { getDashboardSummaryRequest } from '@/services/dashboard.service';

export const DASHBOARD_QUERY_KEY = ['dashboard'];

export function useDashboardSummary() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: getDashboardSummaryRequest,
  });
}
