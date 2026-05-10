import { prisma } from '../config/prisma';
import { ApiError } from '../utils/apiError';

const taskSelect = {
  id: true,
  title: true,
  description: true,
  completed: true,
  userId: true,
  createdAt: true,
  updatedAt: true
} as const;

export const listTasks = async (userId: number, role: 'USER' | 'ADMIN', filters: { completed?: boolean; search?: string }) => {
  return prisma.task.findMany({
    where: {
      ...(role === 'ADMIN' ? {} : { userId }),
      ...(filters.completed === undefined ? {} : { completed: filters.completed }),
      ...(filters.search
        ? {
            title: { contains: filters.search, mode: 'insensitive' }
          }
        : {})
    },
    orderBy: { createdAt: 'desc' },
    select: taskSelect
  });
};

export const createTask = async (userId: number, data: { title: string; description?: string; completed?: boolean }) => {
  return prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      completed: data.completed ?? false,
      userId
    },
    select: taskSelect
  });
};

export const updateTask = async (
  taskId: number,
  userId: number,
  role: 'USER' | 'ADMIN',
  data: { title?: string; description?: string | null; completed?: boolean }
) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new ApiError(404, 'Task not found');
  if (role !== 'ADMIN' && task.userId !== userId) throw new ApiError(403, 'Forbidden');

  return prisma.task.update({
    where: { id: taskId },
    data,
    select: taskSelect
  });
};

export const deleteTask = async (taskId: number, userId: number, role: 'USER' | 'ADMIN') => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new ApiError(404, 'Task not found');
  if (role !== 'ADMIN' && task.userId !== userId) throw new ApiError(403, 'Forbidden');

  await prisma.task.delete({ where: { id: taskId } });
  return { message: 'Task deleted successfully' };
};
