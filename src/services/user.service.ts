import { Role, User } from '../models/user.model';
import { AppError } from '../utils/AppError';
import { assertCanModify, assertValidObjectId } from '../utils/permissions';
import { UserQuery } from '../validators/user.schemas';
import { AuthUser } from './auth.service';

export async function getUserById(id: string) {
  assertValidObjectId(id, 'user id');
  const user = await User.findById(id);
  if (!user) throw AppError.notFound('User not found');
  return user;
}

/** What everyone may see. The email stays private. */
export async function getPublicProfile(id: string) {
  const { _id, username, createdAt } = await getUserById(id);
  return { _id, username, createdAt };
}

export async function listUsers({ page, limit }: UserQuery) {
  const [data, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(),
  ]);
  return { data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function updateRole(id: string, role: Role, currentUser: AuthUser) {
  const user = await getUserById(id);
  // otherwise the only admin could lock everyone out by mistake
  if (user.id === currentUser.id) throw AppError.badRequest('You cannot change your own role');
  user.role = role;
  return user.save();
}

/** Users may delete their own account, and an admin may delete any account. */
export async function deleteUser(id: string, currentUser: AuthUser) {
  const user = await getUserById(id);
  assertCanModify(currentUser, user._id);
  await user.deleteOne();
}
