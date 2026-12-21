import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createWebsiteRequest,
  deleteWebsiteRequest,
  getWebsitesRequest,
  updateWebsiteRequest,
} from '@/services/website.service';
import { DASHBOARD_QUERY_KEY } from '@/hooks/useDashboard';

export const WEBSITES_QUERY_KEY = ['websites'];

export function useWebsites({ activeOnly = false } = {}) {
  return useQuery({
    queryKey: [...WEBSITES_QUERY_KEY, { activeOnly }],
    queryFn: () => getWebsitesRequest({ activeOnly }),
  });
}

export function useCreateWebsite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createWebsiteRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUpdateWebsite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateWebsiteRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useDeleteWebsite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteWebsiteRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}
