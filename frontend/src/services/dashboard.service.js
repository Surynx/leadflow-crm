import { api } from '@/services/api';
import { API_ROUTES } from '@/constants/routes';

export const getDashboardSummaryRequest = async () => {
  const { data } = await api.get(API_ROUTES.DASHBOARD.BASE);
  return data.data;
};
