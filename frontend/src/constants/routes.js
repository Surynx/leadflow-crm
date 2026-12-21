export const USER_KEY = 'leadflow_user';

export const APP_ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  LEADS: '/leads',
  LEAD_DETAILS: '/leads/:id',
  leadDetails: (id) => `/leads/${id}`,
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
  LEADS: {
    BASE: '/leads',
    FOLLOW_UPS: '/leads/follow-ups',
    EXPORT: '/leads/export',
    byId: (id) => `/leads/${id}`,
    status: (id) => `/leads/${id}/status`,
    followUp: (id) => `/leads/${id}/follow-up`,
    notes: (id) => `/leads/${id}/notes`,
    summary: (id) => `/leads/${id}/summary`,
  },
  DASHBOARD: {
    BASE: '/dashboard',
  },
  USERS: {
    BASE: '/users',
    byId: (id) => `/users/${id}`,
  },
};
