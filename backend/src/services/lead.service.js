import { prisma } from '../config/prisma.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { AppError } from '../utils/appError.js';
import { getISTDayBounds, getTodayDateKey, isPastDate, toDateKey } from '../utils/date.js';

const CLOSED_LEAD_STATUSES = ['CONVERTED', 'LOST'];

const NOTE_SELECT = {
  id: true,
  content: true,
  leadId: true,
  authorId: true,
  createdAt: true,
  author: {
    select: {
      id: true,
      name: true,
      role: true,
    },
  },
};

const LEAD_SELECT = {
  id: true,
  name: true,
  phone: true,
  email: true,
  status: true,
  source: true,
  followUpDate: true,
  websiteId: true,
  createdAt: true,
  updatedAt: true,
  website: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
};

const buildLeadWhereClause = ({ search, status, source, websiteId } = {}) => {
  const where = {};

  if (status) where.status = status;
  if (source) where.source = source;
  if (websiteId) where.websiteId = websiteId;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  return where;
};

export const listLeads = async (filters = {}) =>
  prisma.lead.findMany({
    where: buildLeadWhereClause(filters),
    select: LEAD_SELECT,
    orderBy: { createdAt: 'desc' },
  });

export const createLead = async ({
  name,
  phone,
  email,
  status,
  source,
  websiteId,
  followUpDate,
}) => {
  const website = await prisma.website.findUnique({
    where: { id: websiteId },
    select: { id: true, isActive: true },
  });

  if (!website) {
    throw new AppError(ERROR_MESSAGES.LEAD.WEBSITE_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (!website.isActive) {
    throw new AppError(ERROR_MESSAGES.LEAD.WEBSITE_INACTIVE, HTTP_STATUS.BAD_REQUEST);
  }

  return prisma.lead.create({
    data: {
      name,
      phone,
      email: email ?? null,
      status,
      source,
      websiteId,
      followUpDate: followUpDate ?? null,
    },
    select: LEAD_SELECT,
  });
};

export const updateLead = async (id, data) => {
  const existingLead = await prisma.lead.findUnique({
    where: { id },
    select: { id: true, websiteId: true, followUpDate: true },
  });

  if (!existingLead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (data.followUpDate) {
    const existingKey = existingLead.followUpDate ? toDateKey(existingLead.followUpDate) : null;
    const nextKey = toDateKey(data.followUpDate);
    if (nextKey !== existingKey && isPastDate(data.followUpDate)) {
      throw new AppError(ERROR_MESSAGES.LEAD.FOLLOW_UP_DATE_IN_PAST, HTTP_STATUS.BAD_REQUEST);
    }
  }

  if (data.websiteId !== undefined && data.websiteId !== existingLead.websiteId) {
    const website = await prisma.website.findUnique({
      where: { id: data.websiteId },
      select: { id: true },
    });

    if (!website) {
      throw new AppError(ERROR_MESSAGES.LEAD.WEBSITE_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.source !== undefined) updateData.source = data.source;
  if (data.websiteId !== undefined) updateData.websiteId = data.websiteId;
  if (data.followUpDate !== undefined) updateData.followUpDate = data.followUpDate;

  return prisma.lead.update({
    where: { id },
    data: updateData,
    select: LEAD_SELECT,
  });
};

export const updateLeadStatus = async (id, status) => {
  const existingLead = await prisma.lead.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingLead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return prisma.lead.update({
    where: { id },
    data: { status },
    select: LEAD_SELECT,
  });
};

export const deleteLead = async (id) => {
  const existingLead = await prisma.lead.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingLead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  await prisma.lead.delete({ where: { id } });
};

export const getLeadById = async (id) => {
  const lead = await prisma.lead.findUnique({
    where: { id },
    select: {
      ...LEAD_SELECT,
      notes: {
        select: NOTE_SELECT,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!lead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return lead;
};

export const addLeadNote = async ({ leadId, authorId, content }) => {
  const existingLead = await prisma.lead.findUnique({
    where: { id: leadId },
    select: { id: true },
  });

  if (!existingLead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return prisma.lead.update({
    where: { id: leadId },
    data: {
      notes: {
        create: {
          content,
          authorId,
        },
      },
    },
    select: {
      notes: {
        select: NOTE_SELECT,
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  }).then((result) => result.notes[0]);
};

export const updateLeadFollowUp = async (id, followUpDate) => {
  const existingLead = await prisma.lead.findUnique({
    where: { id },
    select: { id: true, followUpDate: true },
  });

  if (!existingLead) {
    throw new AppError(ERROR_MESSAGES.LEAD.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (followUpDate) {
    const existingKey = existingLead.followUpDate ? toDateKey(existingLead.followUpDate) : null;
    const nextKey = toDateKey(followUpDate);
    if (nextKey !== existingKey && isPastDate(followUpDate)) {
      throw new AppError(ERROR_MESSAGES.LEAD.FOLLOW_UP_DATE_IN_PAST, HTTP_STATUS.BAD_REQUEST);
    }
  }

  return prisma.lead.update({
    where: { id },
    data: { followUpDate },
    select: LEAD_SELECT,
  });
};

export const listFollowUps = async () => {
  const todayKey = getTodayDateKey();
  const { startOfDay, endOfDay } = getISTDayBounds(todayKey);

  const [overdue, today] = await Promise.all([
    prisma.lead.findMany({
      where: {
        followUpDate: { lt: startOfDay },
        status: { notIn: CLOSED_LEAD_STATUSES },
      },
      select: LEAD_SELECT,
      orderBy: { followUpDate: 'asc' },
    }),
    prisma.lead.findMany({
      where: {
        followUpDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: { notIn: CLOSED_LEAD_STATUSES },
      },
      select: LEAD_SELECT,
      orderBy: { followUpDate: 'asc' },
    }),
  ]);

  return {
    dateKey: todayKey,
    overdue,
    today,
    counts: {
      overdue: overdue.length,
      today: today.length,
    },
  };
};
