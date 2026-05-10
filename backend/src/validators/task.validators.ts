import { z } from 'zod';

const idParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const taskIdParams = z.object({
  params: idParamSchema
});

export const taskCreateSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().max(500).optional(),
    completed: z.boolean().optional()
  })
});

export const taskUpdateSchema = z.object({
  params: idParamSchema,
  body: z.object({
    title: z.string().trim().min(3).max(120).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    completed: z.boolean().optional()
  })
});

export const taskListQuerySchema = z.object({
  query: z.object({
    completed: z.enum(['true', 'false']).optional(),
    search: z.string().trim().max(120).optional()
  })
});
