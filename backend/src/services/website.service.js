import { prisma } from '../config/prisma.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { AppError } from '../utils/appError.js';

const formatWebsite = ({ _count, ...website }) => ({
  ...website,
  leadCount: _count.leads,
});

const WEBSITE_SELECT = {
  id: true,
  name: true,
  url: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: { leads: true },
  },
};

export const listWebsites = async ({ activeOnly = false } = {}) => {
  const websites = await prisma.website.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    select: WEBSITE_SELECT,
    orderBy: { name: 'asc' },
  });

  return websites.map(formatWebsite);
};

export const createWebsite = async ({ name, url }) => {
  const trimmedName = name.trim();
  const normalizedUrl = url ? url.trim() : null;

  const existing = await prisma.website.findFirst({
    where: { name: { equals: trimmedName, mode: 'insensitive' } },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(ERROR_MESSAGES.WEBSITE.ALREADY_EXISTS, HTTP_STATUS.CONFLICT);
  }

  const website = await prisma.website.create({
    data: { name: trimmedName, url: normalizedUrl },
    select: WEBSITE_SELECT,
  });

  return formatWebsite(website);
};

export const updateWebsite = async (id, { name, url, isActive }) => {
  const existingWebsite = await prisma.website.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingWebsite) {
    throw new AppError(ERROR_MESSAGES.WEBSITE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const updateData = {};

  if (name !== undefined) {
    const trimmedName = name.trim();
    const duplicate = await prisma.website.findFirst({
      where: {
        name: { equals: trimmedName, mode: 'insensitive' },
        NOT: { id },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new AppError(ERROR_MESSAGES.WEBSITE.ALREADY_EXISTS, HTTP_STATUS.CONFLICT);
    }

    updateData.name = trimmedName;
  }

  if (url !== undefined) {
    updateData.url = url ? url.trim() : null;
  }

  if (isActive !== undefined) {
    updateData.isActive = isActive;
  }

  const updated = await prisma.website.update({
    where: { id },
    data: updateData,
    select: WEBSITE_SELECT,
  });

  return formatWebsite(updated);
};

export const deleteWebsite = async (id) => {
  const website = await prisma.website.findUnique({
    where: { id },
    select: {
      id: true,
      _count: {
        select: { leads: true },
      },
    },
  });

  if (!website) {
    throw new AppError(ERROR_MESSAGES.WEBSITE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (website._count.leads > 0) {
    throw new AppError(ERROR_MESSAGES.WEBSITE.HAS_LEADS, HTTP_STATUS.CONFLICT);
  }

  await prisma.website.delete({ where: { id } });
};
