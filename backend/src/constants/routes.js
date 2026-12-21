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
    CREATE: '/',
    BY_ID: '/:id',
    STATUS: '/:id/status',
  },
};
