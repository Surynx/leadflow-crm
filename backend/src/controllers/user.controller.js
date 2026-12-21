import { z } from 'zod';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { SUCCESS_MESSAGES } from '../constants/successMessages.js';
import { sendResponse } from '../utils/response.js';
import { AppError } from '../utils/appError.js';
import {
  listStaffUsers,
  createStaffUser as createStaffUserRecord,
  updateStaffUser as updateStaffUserRecord,
} from '../services/user.service.js';

const createUserSchema = z.object({
  name: z.string().trim().min(1, ERROR_MESSAGES.USER.NAME_REQUIRED),
  email: z.string().trim().email(ERROR_MESSAGES.USER.INVALID_EMAIL),
  password: z.string().min(6, ERROR_MESSAGES.USER.PASSWORD_MIN_LENGTH),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(1, ERROR_MESSAGES.USER.NAME_REQUIRED).optional(),
  email: z.string().trim().email(ERROR_MESSAGES.USER.INVALID_EMAIL).optional(),
  password: z.string().min(6, ERROR_MESSAGES.USER.PASSWORD_MIN_LENGTH).optional(),
  isActive: z.boolean().optional(),
});

const parseIdParam = (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(ERROR_MESSAGES.USER.INVALID_ID, HTTP_STATUS.BAD_REQUEST);
  }
  return id;
};

export const getUsers = async (req, res) => {
  const users = await listStaffUsers();

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: SUCCESS_MESSAGES.USER.LIST_RETRIEVED,
    data: { users },
  });
};

export const createUser = async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const user = await createStaffUserRecord(parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: SUCCESS_MESSAGES.USER.CREATED,
    data: { user },
  });
};

export const updateUser = async (req, res) => {
  const id = parseIdParam(req.params.id);
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const user = await updateStaffUserRecord(id, parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: SUCCESS_MESSAGES.USER.UPDATED,
    data: { user },
  });
};
