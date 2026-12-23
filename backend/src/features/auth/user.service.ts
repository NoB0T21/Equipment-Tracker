import { prisma } from '../../lib/prisma.js';
import { UserPayload } from './types.js';
import type { registerUserBody } from './user.validation.schema.js';

export const findUserByUserName = async (username: string) => {
  return prisma.users.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      password: true,
      created_at: true,
      updated_at: true,
    },
  });
};

export const createUser = async (data: registerUserBody) => {
  return prisma.users.create({
    data: {
      username: data.username,
      password: data.password,
    },
    select: {
      id: true,
      username: true,
      created_at: true,
      updated_at: true,
    },
  }) as unknown as UserPayload;
};
