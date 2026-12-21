import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { sendResponse } from '../utils/response.js';

export const notFoundHandler = (req, res) =>
  sendResponse(res, {
    statusCode: HTTP_STATUS.NOT_FOUND,
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });

export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;

  return sendResponse(res, {
    statusCode,
    success: false,
    message: err.message || ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR,
    data: env.nodeEnv === 'development' && err.stack ? { stack: err.stack } : null,
  });
};
