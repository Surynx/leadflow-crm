import { z } from 'zod';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { LEAD_SOURCE_VALUES, LEAD_STATUS_VALUES, PHONE_REGEX } from '../constants/leads.js';
import { sendResponse } from '../utils/response.js';
import { AppError } from '../utils/appError.js';
import { isPastDate, parseValidDate, getTodayDateKey, toDateKey } from '../utils/date.js';
import { buildCsv } from '../utils/csv.js';
import {
  listLeads,
  getLeadById,
  createLead as createLeadRecord,
  updateLead as updateLeadRecord,
  updateLeadStatus as updateLeadStatusRecord,
  updateLeadFollowUp as updateLeadFollowUpRecord,
  addLeadNote as addLeadNoteRecord,
  listFollowUps,
  deleteLead as deleteLeadRecord,
} from '../services/lead.service.js';

const optionalEmailSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || z.string().email().safeParse(value).success,
    ERROR_MESSAGES.LEAD.INVALID_EMAIL,
  )
  .transform((value) => (value === '' ? null : value.toLowerCase()))
  .nullable()
  .optional();

const optionalDateSchema = z
  .union([z.string().trim(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) return undefined;
    if (value === null || value === '') return null;
    const parsedDate = parseValidDate(value);
    if (!parsedDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: ERROR_MESSAGES.LEAD.INVALID_FOLLOW_UP_DATE,
      });
      return z.NEVER;
    }
    return parsedDate;
  });

const createLeadSchema = z.object({
  name: z.string().trim().min(1, ERROR_MESSAGES.LEAD.NAME_REQUIRED),
  phone: z.string().trim().regex(PHONE_REGEX, ERROR_MESSAGES.LEAD.INVALID_PHONE),
  email: optionalEmailSchema,
  websiteId: z.coerce.number().int().positive(ERROR_MESSAGES.LEAD.WEBSITE_REQUIRED),
  status: z
    .enum(LEAD_STATUS_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_STATUS })
    .optional(),
  source: z
    .enum(LEAD_SOURCE_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_SOURCE })
    .optional(),
  followUpDate: optionalDateSchema,
});

const updateLeadSchema = z.object({
  name: z.string().trim().min(1, ERROR_MESSAGES.LEAD.NAME_REQUIRED).optional(),
  phone: z.string().trim().regex(PHONE_REGEX, ERROR_MESSAGES.LEAD.INVALID_PHONE).optional(),
  email: optionalEmailSchema,
  websiteId: z.coerce.number().int().positive(ERROR_MESSAGES.LEAD.WEBSITE_REQUIRED).optional(),
  status: z
    .enum(LEAD_STATUS_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_STATUS })
    .optional(),
  source: z
    .enum(LEAD_SOURCE_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_SOURCE })
    .optional(),
  followUpDate: optionalDateSchema,
});

const updateStatusSchema = z.object({
  status: z.enum(LEAD_STATUS_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_STATUS }),
});

const updateFollowUpSchema = z.object({
  followUpDate: z
    .union([z.string().trim(), z.null()])
    .transform((value, ctx) => {
      if (value === null || value === '') return null;
      const parsedDate = parseValidDate(value);
      if (!parsedDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: ERROR_MESSAGES.LEAD.INVALID_FOLLOW_UP_DATE,
        });
        return z.NEVER;
      }
      return parsedDate;
    }),
});

const createNoteSchema = z.object({
  content: z.string().trim().min(1, ERROR_MESSAGES.LEAD.NOTE_REQUIRED),
});

const listLeadsQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z
    .enum(LEAD_STATUS_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_STATUS })
    .optional(),
  source: z
    .enum(LEAD_SOURCE_VALUES, { message: ERROR_MESSAGES.LEAD.INVALID_SOURCE })
    .optional(),
  websiteId: z.coerce.number().int().positive(ERROR_MESSAGES.WEBSITE.INVALID_ID).optional(),
});

const parseIdParam = (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(ERROR_MESSAGES.LEAD.INVALID_ID, HTTP_STATUS.BAD_REQUEST);
  }
  return id;
};

export const getLeads = async (req, res) => {
  const rawQuery = {
    search: req.query.search || undefined,
    status: req.query.status || undefined,
    source: req.query.source || undefined,
    websiteId: req.query.websiteId || undefined,
  };

  const parsed = listLeadsQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const leads = await listLeads(parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Leads retrieved successfully',
    data: { leads },
  });
};

const CSV_HEADERS = [
  'ID',
  'Name',
  'Phone',
  'Email',
  'Website',
  'Source',
  'Status',
  'Follow-up Date (IST)',
  'Created Date (IST)',
];

export const exportLeadsCsv = async (req, res) => {
  const rawQuery = {
    search: req.query.search || undefined,
    status: req.query.status || undefined,
    source: req.query.source || undefined,
    websiteId: req.query.websiteId || undefined,
  };

  const parsed = listLeadsQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const leads = await listLeads(parsed.data);

  const rows = leads.map((lead) => [
    lead.id,
    lead.name,
    lead.phone,
    lead.email || '',
    lead.website?.name || '',
    lead.source,
    lead.status,
    lead.followUpDate ? toDateKey(lead.followUpDate) : '',
    toDateKey(lead.createdAt),
  ]);

  const csvContent = buildCsv(CSV_HEADERS, rows);
  const filename = `leadflow-leads-${getTodayDateKey()}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(HTTP_STATUS.OK).send(csvContent);
};

export const createLead = async (req, res) => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  if (parsed.data.followUpDate && isPastDate(parsed.data.followUpDate)) {
    throw new AppError(ERROR_MESSAGES.LEAD.FOLLOW_UP_DATE_IN_PAST, HTTP_STATUS.BAD_REQUEST);
  }

  const lead = await createLeadRecord(parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Lead created successfully',
    data: { lead },
  });
};

export const updateLead = async (req, res) => {
  const id = parseIdParam(req.params.id);
  const parsed = updateLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const lead = await updateLeadRecord(id, parsed.data);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Lead updated successfully',
    data: { lead },
  });
};

export const updateLeadStatus = async (req, res) => {
  const id = parseIdParam(req.params.id);
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const lead = await updateLeadStatusRecord(id, parsed.data.status);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Lead status updated successfully',
    data: { lead },
  });
};

export const deleteLead = async (req, res) => {
  const id = parseIdParam(req.params.id);
  await deleteLeadRecord(id);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Lead deleted successfully',
  });
};

export const getLeadDetails = async (req, res) => {
  const id = parseIdParam(req.params.id);
  const lead = await getLeadById(id);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Lead details retrieved successfully',
    data: { lead },
  });
};

export const addLeadNote = async (req, res) => {
  const leadId = parseIdParam(req.params.id);
  const parsed = createNoteSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const note = await addLeadNoteRecord({
    leadId,
    authorId: req.user.id,
    content: parsed.data.content,
  });

  return sendResponse(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Note added successfully',
    data: { note },
  });
};

export const updateLeadFollowUp = async (req, res) => {
  const id = parseIdParam(req.params.id);
  const parsed = updateFollowUpSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0].message, HTTP_STATUS.BAD_REQUEST);
  }

  const lead = await updateLeadFollowUpRecord(id, parsed.data.followUpDate);

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Follow-up date updated successfully',
    data: { lead },
  });
};

export const getFollowUps = async (req, res) => {
  const followUps = await listFollowUps();

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: 'Follow-ups retrieved successfully',
    data: followUps,
  });
};
