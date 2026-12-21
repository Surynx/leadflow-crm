import { prisma } from '../config/prisma.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { ERROR_MESSAGES } from '../constants/errorMessages.js';
import { AppError } from '../utils/appError.js';
import { comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

const USER_PUBLIC_FIELDS = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      ...USER_PUBLIC_FIELDS,
      passwordHash: true,
    },
  });

  if (!user || !user.isActive) {
    throw new AppError(ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  const token = signToken({ userId: user.id, role: user.role });

  const { passwordHash: passwordHash, ...publicUser } = user;
  return { token, user: publicUser };
};
