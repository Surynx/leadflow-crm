import { prisma } from '../config/prisma.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { ROLES } from '../constants/roles.js';
import { AppError } from '../utils/appError.js';
import { hashPassword } from '../utils/password.js';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export const listStaffUsers = async () =>
  prisma.user.findMany({
    where: { role: ROLES.STAFF },
    select: USER_SELECT,
    orderBy: { createdAt: 'desc' },
  });

export const createStaffUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(ERROR_MESSAGES.USER.EMAIL_EXISTS, HTTP_STATUS.CONFLICT);
  }

  const passwordHash = await hashPassword(password);

  return prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: ROLES.STAFF,
    },
    select: USER_SELECT,
  });
};

export const updateStaffUser = async (id, { name, email, password, isActive }) => {
  const existingUser = await prisma.user.findFirst({
    where: { id, role: ROLES.STAFF },
    select: { id: true },
  });

  if (!existingUser) {
    throw new AppError(ERROR_MESSAGES.USER.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const updateData = {};

  if (name !== undefined) {
    updateData.name = name.trim();
  }

  if (email !== undefined) {
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        NOT: { id },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new AppError(ERROR_MESSAGES.USER.EMAIL_EXISTS, HTTP_STATUS.CONFLICT);
    }

    updateData.email = normalizedEmail;
  }

  if (password !== undefined) {
    updateData.passwordHash = await hashPassword(password);
  }

  if (isActive !== undefined) {
    updateData.isActive = isActive;
  }

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: USER_SELECT,
  });
};
