import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'leadflow_token';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const getAuthCookieOptions = () => ({
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: ONE_DAY_MS,
});
