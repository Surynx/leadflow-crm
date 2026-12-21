import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addLeadNoteRequest,
  createLeadRequest,
  deleteLeadRequest,
  generateLeadSummaryRequest,
  getFollowUpsRequest,
  getLeadDetailsRequest,
  getLeadsRequest,
  updateLeadFollowUpRequest,
  updateLeadRequest,
  updateLeadStatusRequest,
} from '@/services/lead.service';
import { WEBSITES_QUERY_KEY } from '@/hooks/useWebsites';
import { DASHBOARD_QUERY_KEY } from '@/hooks/useDashboard';

export const LEADS_QUERY_KEY = ['leads'];
export const LEAD_DETAILS_QUERY_KEY = (id) => ['lead', String(id)];
export const FOLLOW_UPS_QUERY_KEY = ['follow-ups'];

export function useLeads(filters = {}) {
  return useQuery({
    queryKey: [...LEADS_QUERY_KEY, filters],
    queryFn: () => getLeadsRequest(filters),
  });
}

export function useLeadDetails(id) {
  return useQuery({
    queryKey: LEAD_DETAILS_QUERY_KEY(id),
    queryFn: () => getLeadDetailsRequest(id),
    enabled: Boolean(id),
  });
}

export function useFollowUps() {
  return useQuery({
    queryKey: FOLLOW_UPS_QUERY_KEY,
    queryFn: getFollowUpsRequest,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createLeadRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: FOLLOW_UPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLeadRequest,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_DETAILS_QUERY_KEY(variables.id) });
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: FOLLOW_UPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLeadStatusRequest,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_DETAILS_QUERY_KEY(variables.id) });
      queryClient.invalidateQueries({ queryKey: FOLLOW_UPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUpdateLeadFollowUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLeadFollowUpRequest,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_DETAILS_QUERY_KEY(variables.id) });
      queryClient.invalidateQueries({ queryKey: FOLLOW_UPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useAddLeadNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addLeadNoteRequest,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEAD_DETAILS_QUERY_KEY(variables.id) });
    },
  });
}

export function useGenerateLeadSummary() {
  return useMutation({
    mutationFn: generateLeadSummaryRequest,
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLeadRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: WEBSITES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: FOLLOW_UPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}
