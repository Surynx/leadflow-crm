import { api } from '@/services/api';
import { API_ROUTES } from '@/constants/routes';

export const getUsersRequest = async () => {
  const { data } = await api.get(API_ROUTES.USERS.BASE);
  return data.data.users;
};

export const createUserRequest = async (payload) => {
  const { data } = await api.post(API_ROUTES.USERS.BASE, payload);
  return data.data.user;
};

export const updateUserRequest = async ({ id, ...payload }) => {
  const { data } = await api.patch(API_ROUTES.USERS.byId(id), payload);
  return data.data.user;
};
