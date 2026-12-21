import { prisma } from '../config/prisma.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { AUTH_COOKIE_NAME } from '../constants/cookie.js';
import { AppError } from '../utils/appError.js';
import { verifyToken } from '../utils/jwt.js';

export const authenticate = async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    throw new AppError(ERROR_MESSAGES.AUTH.TOKEN_REQUIRED, HTTP_STATUS.UNAUTHORIZED);
  }

  let decoded;

  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError(ERROR_MESSAGES.AUTH.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new AppError(ERROR_MESSAGES.AUTH.USER_INACTIVE_OR_MISSING, HTTP_STATUS.UNAUTHORIZED);
  }

  req.user = user;
  next();
};
