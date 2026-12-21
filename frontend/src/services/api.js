import axios from 'axios';
import { env } from '@/config/env';
import { API_ROUTES, USER_KEY } from '@/constants/routes';

export const api = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes(API_ROUTES.AUTH.LOGIN);
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem(USER_KEY);
    }
    return Promise.reject(error);
  },
);
