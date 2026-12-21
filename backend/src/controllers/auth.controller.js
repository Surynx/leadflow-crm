import { z } from 'zod';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from '../constants/cookie.js';
import { sendResponse } from '../utils/response.js';
import { AppError } from '../utils/appError.js';
import { loginUser } from '../services/auth.service.js';

const loginSchema = z.object({
  email: z.string().trim().email(ERROR_MESSAGES.AUTH.INVALID_EMAIL),
  password: z.string().min(1, ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED),
});

export const login = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const { token, user } = await loginUser(parsed.data);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Login successful',
    data: { user },
  });
};

export const logout = (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Logged out successfully',
  });
};
