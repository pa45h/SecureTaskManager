import { Router } from 'express';
import authRoutes from './auth.routes';
import taskRoutes from './task.routes';
import { requireAuth, requireRole } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { prisma } from '../config/prisma';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);

router.get(
  '/admin/stats',
  requireAuth,
  requireRole('ADMIN'),
  asyncHandler(async (_req, res) => {
    const [users, tasks] = await Promise.all([prisma.user.count(), prisma.task.count()]);
    res.json({ users, tasks });
  })
);

export default router;
