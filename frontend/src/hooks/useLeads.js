import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createLeadRequest,
  deleteLeadRequest,
  getLeadsRequest,
  updateLeadRequest,
  updateLeadStatusRequest,
} from '@/services/lead.service';
import { WEBSITES_QUERY_KEY } from '@/hooks/useWebsites';

export const LEADS_QUERY_KEY = ['leads'];

export function useLeads(filters = {}) {
  return useQuery({
    queryKey: [...LEADS_QUERY_KEY, filters],
    queryFn: () => getLeadsRequest(filters),
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createLeadRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLeadRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLeadStatusRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLeadRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
    },
  });
}
