import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { SUCCESS_MESSAGES } from '../constants/successMessages.js';
import { sendResponse } from '../utils/response.js';
import { AppError } from '../utils/appError.js';
import { toDateKey } from '../utils/date.js';
import { generateLeadSummary } from '../services/ai.summary.service.js';

const MAX_NOTES_FOR_SUMMARY = 20;
const MAX_NOTES_LENGTH = 4000;

const parseLeadId = (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(ERROR_MESSAGES.LEAD.INVALID_ID, HTTP_STATUS.BAD_REQUEST);
  }
  return id;
};

const formatNotesForAi = (notes) =>
  notes
    .reverse()
    .map((note, index) => `${index + 1}. [${toDateKey(note.createdAt)}] ${note.content}`)
    .join('\n')
    .slice(0, MAX_NOTES_LENGTH);

export const summarizeLead = async (req, res) => {
  console.log("hitted");
  const leadId = parseLeadId(req.params.id);

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    select: { id: true },
  });

  if (!lead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const notes = await prisma.leadNote.findMany({
    where: { leadId },
    select: {
      content: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: MAX_NOTES_FOR_SUMMARY,
  });

  if (notes.length === 0) {
    throw new AppError(ERROR_MESSAGES.AI.NO_NOTES, HTTP_STATUS.BAD_REQUEST);
  }

  if (!env.geminiApiKey || !env.geminiModel) {
    throw new AppError(ERROR_MESSAGES.AI.NOT_CONFIGURED, HTTP_STATUS.SERVICE_UNAVAILABLE);
  }

  let result;
  try {
    result = await generateLeadSummary(formatNotesForAi(notes));
  } catch {
    throw new AppError(ERROR_MESSAGES.AI.UNAVAILABLE, HTTP_STATUS.SERVICE_UNAVAILABLE);
  }

  return sendResponse(res, {
    statusCode: HTTP_STATUS.OK,
    message: SUCCESS_MESSAGES.AI.SUMMARY_GENERATED,
    data: result,
  });
};
