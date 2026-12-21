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

export const getLeadDetailsRequest = async (id) => {
  const { data } = await api.get(API_ROUTES.LEADS.byId(id));
  return data.data.lead;
};

export const addLeadNoteRequest = async ({ id, content }) => {
  const { data } = await api.post(API_ROUTES.LEADS.notes(id), { content });
  return data.data.note;
};

export const generateLeadSummaryRequest = async (id) => {
  const { data } = await api.post(API_ROUTES.LEADS.summary(id));
  return data.data;
};

export const updateLeadFollowUpRequest = async ({ id, followUpDate }) => {
  const { data } = await api.patch(API_ROUTES.LEADS.followUp(id), { followUpDate });
  return data.data.lead;
};

export const getFollowUpsRequest = async () => {
  const { data } = await api.get(API_ROUTES.LEADS.FOLLOW_UPS);
  return data.data;
};

export const exportLeadsCsvRequest = async (filters = {}) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.status) params.status = filters.status;
  if (filters.source) params.source = filters.source;
  if (filters.websiteId) params.websiteId = filters.websiteId;

  const response = await api.get(API_ROUTES.LEADS.EXPORT, {
    params,
    responseType: 'blob',
  });

  const contentDisposition = response.headers['content-disposition'] || '';
  const filenameMatch = /filename="([^"]+)"/.exec(contentDisposition);
  const filename = filenameMatch?.[1] || 'leadflow-leads.csv';

  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
