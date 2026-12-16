import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { getAuthUser, requireRole } from '../../src/middlewares/auth.middleware';
import { assertCanModify, assertValidObjectId, canModify } from '../../src/utils/permissions';

const ownerId = new Types.ObjectId();
const owner = { id: ownerId.toString(), role: 'user' as const };
const stranger = { id: new Types.ObjectId().toString(), role: 'user' as const };
const admin = { id: new Types.ObjectId().toString(), role: 'admin' as const };

const resWith = (user?: object) => ({ locals: { user } }) as unknown as Response;

describe('canModify', () => {
  it('allows the owner and an admin, but not another user', () => {
    expect(canModify(owner, ownerId)).toBe(true);
    expect(canModify(admin, ownerId)).toBe(true);
    expect(canModify(stranger, ownerId)).toBe(false);
  });

  it('assertCanModify throws 403 for another user', () => {
    expect(() => assertCanModify(owner, ownerId)).not.toThrow();
    expect(() => assertCanModify(stranger, ownerId)).toThrow(expect.objectContaining({ statusCode: 403 }));
  });
});

describe('assertValidObjectId', () => {
  it('throws 400 for a malformed id', () => {
    expect(() => assertValidObjectId(ownerId.toString(), 'movie id')).not.toThrow();
    expect(() => assertValidObjectId('123', 'movie id')).toThrow(
      expect.objectContaining({ statusCode: 400, message: 'Invalid movie id' }),
    );
  });

  it('rejects a 12 character string that is not a hex id', () => {
    expect(() => assertValidObjectId('hello-world!', 'movie id')).toThrow(expect.objectContaining({ statusCode: 400 }));
  });
});

describe('requireRole', () => {
  it('continues when the role is allowed', () => {
    const next = jest.fn();

    requireRole('admin')({} as Request, resWith(admin), next);

    expect(next).toHaveBeenCalled();
  });

  it('throws 403 for another role and 401 when nobody is logged in', () => {
    const run = (res: Response) => () => requireRole('admin')({} as Request, res, jest.fn());

    expect(run(resWith(stranger))).toThrow(expect.objectContaining({ statusCode: 403 }));
    expect(run(resWith())).toThrow(expect.objectContaining({ statusCode: 401 }));
  });
});

describe('getAuthUser', () => {
  it('returns the logged in user', () => {
    expect(getAuthUser(resWith(owner))).toEqual(owner);
  });
});
