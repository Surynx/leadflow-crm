import { HTTP_STATUS } from '../constants/httpStatus.js';

export const sendResponse = (
  res,
  { statusCode = HTTP_STATUS.OK, success = true, message, data = null }
) => {
  const payload = { success };

  if (message) payload.message = message;
  if (data !== null) payload.data = data;

  return res.status(statusCode).json(payload);
};
