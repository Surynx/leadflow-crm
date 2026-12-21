export const USER_KEY = 'leadflow_user';

export const APP_ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  LEADS: '/leads',
  FOLLOW_UPS: '/follow-ups',
  WEBSITES: '/websites',
  USERS: '/users',
};

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
  },
  WEBSITES: {
    BASE: '/websites',
    byId: (id) => `/websites/${id}`,
  },
};
