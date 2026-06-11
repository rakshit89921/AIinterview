import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from './error.middleware';

export const validate = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errorMessages = (result.error as ZodError).issues
        .map((issue) => `${issue.path.map(String).join('.')}: ${issue.message}`)
        .join(', ');
      throw new AppError(`Validation error: ${errorMessages}`, 400);
    }

    req.body = result.data;
    next();
  };
};

export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errorMessages = (result.error as ZodError).issues
        .map((issue) => `${issue.path.map(String).join('.')}: ${issue.message}`)
        .join(', ');
      throw new AppError(`Validation error: ${errorMessages}`, 400);
    }

    req.query = result.data as typeof req.query;
    next();
  };
};
