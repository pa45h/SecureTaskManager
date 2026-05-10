import { Router } from 'express';
import { createNewTask, editTask, getTasks, removeTask } from '../controllers/task.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middleware/validate';
import { taskCreateSchema, taskIdParams, taskListQuerySchema, taskUpdateSchema } from '../validators/task.validators';

const router = Router();

router.use(requireAuth);
router.get('/', validate(taskListQuerySchema), asyncHandler(getTasks));
router.post('/', validate(taskCreateSchema), asyncHandler(createNewTask));
router.patch('/:id', validate(taskUpdateSchema), asyncHandler(editTask));
router.delete('/:id', validate(taskIdParams), asyncHandler(removeTask));

router.get('/admin/overview', requireRole('ADMIN'), asyncHandler(async (_req, res) => {
  res.json({ message: 'Admin access confirmed' });
}));

export default router;
