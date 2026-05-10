import { Role, type User } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/apiError';
import { comparePassword, hashPassword } from '../utils/password';
import { signAuthToken } from '../utils/jwt';

type SafeUser = Pick<User, 'id' | 'name' | 'email' | 'role' | 'createdAt' | 'updatedAt'>;

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true
} as const;

const createSession = (user: SafeUser) => ({
  token: signAuthToken({ sub: user.id, role: user.role }),
  user
});

export const registerUser = async (data: { name: string; email: string; password: string }) => {
  const normalizedEmail = data.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existingUser) throw new ApiError(409, 'Email already in use');

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: normalizedEmail,
      passwordHash: await hashPassword(data.password),
      role: Role.USER
    },
    select: userSelect
  });

  return createSession(user);
};

export const loginUser = async (data: { email: string; password: string }) => {
  const normalizedEmail = data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) throw new ApiError(401, 'Invalid credentials');

  const isValid = await comparePassword(data.password, user.passwordHash);
  if (!isValid) throw new ApiError(401, 'Invalid credentials');

  return createSession(await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: userSelect }));
};
