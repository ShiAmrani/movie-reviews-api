import { User } from '../models/user.model';
import { AppError } from '../utils/AppError';

export async function getUserById(id: string) {
  const user = await User.findById(id);
  if (!user) throw AppError.notFound('User not found');
  return user;
}
