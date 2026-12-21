import { z } from 'zod';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { sendResponse } from '../utils/response.js';
import { AppError } from '../utils/appError.js';
import {
  listWebsites,
  createWebsite as createWebsiteRecord,
  updateWebsite as updateWebsiteRecord,
  deleteWebsite as deleteWebsiteRecord,
} from '../services/website.service.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || /^https?:\/\/.+/.test(value),
    ERROR_MESSAGES.WEBSITE.INVALID_URL,
  )
  .transform((value) => (value === '' ? null : value))
  .nullable()
  .optional();

const createWebsiteSchema = z.object({
  name: z.string().trim().min(1, ERROR_MESSAGES.WEBSITE.NAME_REQUIRED),
  url: optionalUrlSchema,
});

const updateWebsiteSchema = z.object({
  name: z.string().trim().min(1, ERROR_MESSAGES.WEBSITE.NAME_REQUIRED).optional(),
  url: optionalUrlSchema,
  isActive: z.boolean().optional(),
});

const parseIdParam = (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(ERROR_MESSAGES.WEBSITE.INVALID_ID, HTTP_STATUS.BAD_REQUEST);
  }
  return id;
};

export const getWebsites = async (req, res) => {
  const activeOnly = req.query.activeOnly === 'true';
  const websites = await listWebsites({ activeOnly });

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Websites retrieved successfully',
    data: { websites },
  });
};

export const createWebsite = async (req, res) => {
  const parsed = createWebsiteSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const website = await createWebsiteRecord(parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Website created successfully',
    data: { website },
  });
};

export const updateWebsite = async (req, res) => {
  const id = parseIdParam(req.params.id);
  const parsed = updateWebsiteSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const website = await updateWebsiteRecord(id, parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Website updated successfully',
    data: { website },
  });
};

export const deleteWebsite = async (req, res) => {
  const id = parseIdParam(req.params.id);
  await deleteWebsiteRecord(id);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Website deleted successfully',
  });
};
