import { NextFunction, Request, Response } from 'express';
import { Role, User } from '../models/user.model';
import { AuthUser, verifyToken } from '../services/auth.service';
import { AppError } from '../utils/AppError';
import { isObjectId } from '../utils/permissions';

/**
 * Requires an "Authorization: Bearer <token>" header.
 * The role comes from the database, so a role change or a deleted user takes effect immediately.
 */
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw AppError.unauthorized();

  const { id } = verifyToken(token);
  const user = isObjectId(id) ? await User.findById(id) : null;
  if (!user) throw AppError.unauthorized('User no longer exists');

  res.locals.user = { id: user.id, role: user.role };
  next();
}

/** The user that authenticate() found. */
export function getAuthUser(res: Response): AuthUser {
  if (!res.locals.user) throw AppError.unauthorized();
  return res.locals.user;
}

/** Use after authenticate. */
export function requireRole(...roles: Role[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(getAuthUser(res).role)) throw AppError.forbidden();
    next();
  };
}
