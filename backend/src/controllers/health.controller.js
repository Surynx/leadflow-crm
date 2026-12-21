import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/response.js';

export const getHealth = (req, res) =>
  sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'LeadFlow API is running',
    data: {
      service: 'leadflow-api',
      timestamp: new Date().toISOString(),
    },
  });
