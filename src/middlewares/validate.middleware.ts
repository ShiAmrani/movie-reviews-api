import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AppError } from '../utils/AppError';

type Source = 'body' | 'query';

/**
 * Validates req.body or req.query with a zod schema.
 * The parsed body replaces req.body; the parsed query is stored in res.locals.query
 * (req.query is read-only in Express 5).
 */
export function validate(schema: ZodType, source: Source = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
      throw AppError.badRequest('Validation failed', details);
    }
    if (source === 'body') req.body = result.data;
    else res.locals.query = result.data;
    next();
  };
}
