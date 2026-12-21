import { api } from '@/services/api';
import { API_ROUTES } from '@/constants/routes';

export const getLeadsRequest = async (filters = {}) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.status) params.status = filters.status;
  if (filters.source) params.source = filters.source;
  if (filters.websiteId) params.websiteId = filters.websiteId;

  const { data } = await api.get(API_ROUTES.LEADS.BASE, { params });
  return data.data.leads;
};

export const createLeadRequest = async (payload) => {
  const { data } = await api.post(API_ROUTES.LEADS.BASE, payload);
  return data.data.lead;
};

export const updateLeadRequest = async ({ id, ...payload }) => {
  const { data } = await api.patch(API_ROUTES.LEADS.byId(id), payload); 
  return data.data.lead;
};

export const updateLeadStatusRequest = async ({ id, status }) => {
  const { data } = await api.patch(API_ROUTES.LEADS.status(id), { status });
  return data.data.lead;
};

export const deleteLeadRequest = async (id) => {
  const { data } = await api.delete(API_ROUTES.LEADS.byId(id));
  return data;
};
