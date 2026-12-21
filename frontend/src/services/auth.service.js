import { api } from '@/services/api';
import { API_ROUTES } from '@/constants/routes';

export const loginRequest = async (credentials) => {
  const { data } = await api.post(API_ROUTES.AUTH.LOGIN, credentials);
  return data.data;
};

export const logoutRequest = async () => {
  await api.post(API_ROUTES.AUTH.LOGOUT);
};
