import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

/** Turns every error into the same JSON shape: { error: { message, details? } } */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: { message: err.message, details: err.details } });
  }

  // MongoDB unique index violation
  if ((err as { code?: number })?.code === 11000) {
    return res.status(409).json({ error: { message: 'Duplicate resource' } });
  }

  // Errors from express.json(): malformed JSON (400), body too large (413) etc.
  const status = (err as { status?: number })?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    const isParseError = (err as { type?: string }).type === 'entity.parse.failed';
    return res.status(status).json({ error: { message: isParseError ? 'Malformed JSON body' : (err as Error).message } });
  }

  if (process.env.NODE_ENV !== 'test') console.error(err);
  return res.status(500).json({ error: { message: 'Internal server error' } });
}
