import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { ROLES } from '../constants/roles.js';
import { AppError } from '../utils/appError.js';

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    throw new AppError(ERROR_MESSAGES.ROLE.ADMIN_REQUIRED, HTTP_STATUS.FORBIDDEN);
  }

  next();
};
