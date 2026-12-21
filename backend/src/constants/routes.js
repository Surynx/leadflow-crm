export const ROUTES = {
  API_BASE: '/api',
  HEALTH: {
    BASE: '/health',
    CHECK: '/',
  },
  AUTH: {
    BASE: '/auth',
    LOGIN: '/login',
    LOGOUT: '/logout',
  },
  WEBSITES: {
    BASE: '/websites',
    LIST: '/',
    CREATE: '/',
    BY_ID: '/:id',
  },
  LEADS: {
    BASE: '/leads',
    LIST: '/',
    FOLLOW_UPS_LIST: '/follow-ups',
    EXPORT: '/export',
    CREATE: '/',
    BY_ID: '/:id',
    STATUS: '/:id/status',
    UPDATE_FOLLOW_UP: '/:id/follow-up',
    NOTES: '/:id/notes',
    SUMMARY: '/:id/summary',
  },
  DASHBOARD: {
    BASE: '/dashboard',
    SUMMARY: '/',
  },
  USERS: {
    BASE: '/users',
    LIST: '/',
    CREATE: '/',
    BY_ID: '/:id',
  },
};
