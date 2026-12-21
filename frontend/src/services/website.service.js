import { api } from '@/services/api';
import { API_ROUTES } from '@/constants/routes';

export const getWebsitesRequest = async ({ activeOnly = false } = {}) => {
  const { data } = await api.get(API_ROUTES.WEBSITES.BASE, {
    params: activeOnly ? { activeOnly: 'true' } : undefined,
  });
  return data.data.websites;
};

export const createWebsiteRequest = async (payload) => {
  const { data } = await api.post(API_ROUTES.WEBSITES.BASE, payload);
  return data.data.website;
};

export const updateWebsiteRequest = async ({ id, ...payload }) => {
  const { data } = await api.patch(API_ROUTES.WEBSITES.byId(id), payload);
  return data.data.website;
};

export const deleteWebsiteRequest = async (id) => {
  const { data } = await api.delete(API_ROUTES.WEBSITES.byId(id));
  return data;
};
