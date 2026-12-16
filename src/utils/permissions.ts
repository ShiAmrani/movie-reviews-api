import { Types } from 'mongoose';
import type { AuthUser } from '../services/auth.service';
import { AppError } from './AppError';

/** The owner of a resource or an admin may change it. */
export function canModify(user: AuthUser, ownerId: Types.ObjectId | string): boolean {
  return user.role === 'admin' || user.id === ownerId.toString();
}

export function assertCanModify(user: AuthUser, ownerId: Types.ObjectId | string): void {
  if (!canModify(user, ownerId)) throw AppError.forbidden();
}

// ObjectId.isValid() also accepts any 12 character string, so the format is checked directly
export function isObjectId(id: string): boolean {
  return /^[0-9a-f]{24}$/i.test(id);
}

export function assertValidObjectId(id: string, name = 'id'): void {
  if (!isObjectId(id)) throw AppError.badRequest(`Invalid ${name}`);
}
