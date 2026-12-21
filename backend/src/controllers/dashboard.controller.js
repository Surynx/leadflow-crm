import { HTTP_STATUS } from '../constants/httpStatus.js';
import { SUCCESS_MESSAGES } from '../constants/successMessages.js';
import { sendResponse } from '../utils/response.js';
import { getDashboardSummary } from '../services/dashboard.service.js';

export const getDashboard = async (req, res) => {
  const summary = await getDashboardSummary();

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: SUCCESS_MESSAGES.DASHBOARD.RETRIEVED,
    data: summary,
  });
};
