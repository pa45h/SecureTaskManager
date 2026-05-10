import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/apiError';

export const validate = (schema: { body?: ZodTypeAny; params?: ZodTypeAny; query?: ZodTypeAny }) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schema.params) req.params = schema.params.parse(req.params);
      if (schema.query) req.query = schema.query.parse(req.query);
      if (schema.body) req.body = schema.body.parse(req.body);
      next();
    } catch (error) {
      next(new ApiError(400, 'Validation failed', error));
    }
  };
};
