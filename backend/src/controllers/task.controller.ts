import type { Request, Response } from 'express';
import { createTask, deleteTask, listTasks, updateTask } from '../services/task.service';

export const getTasks = async (req: Request, res: Response) => {
  const completed = req.query.completed === 'true' ? true : req.query.completed === 'false' ? false : undefined;
  const tasks = await listTasks(req.user!.id, req.user!.role, {
    completed,
    search: typeof req.query.search === 'string' ? req.query.search : undefined
  });
  return res.json({ tasks });
};

export const createNewTask = async (req: Request, res: Response) => {
  const task = await createTask(req.user!.id, req.body);
  return res.status(201).json({ task });
};

export const editTask = async (req: Request, res: Response) => {
  const task = await updateTask(Number(req.params.id), req.user!.id, req.user!.role, req.body);
  return res.json({ task });
};

export const removeTask = async (req: Request, res: Response) => {
  const result = await deleteTask(Number(req.params.id), req.user!.id, req.user!.role);
  return res.json(result);
};
