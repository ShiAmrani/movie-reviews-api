import bcrypt from 'bcryptjs';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { config } from '../config/env';
import { Role, User, UserDocument } from '../models/user.model';
import { AppError } from '../utils/AppError';
import { LoginInput, RegisterInput } from '../validators/auth.schemas';

const SALT_ROUNDS = 10;

// Compared against when the email does not exist, so a failed login takes the same time either way
const DUMMY_HASH = bcrypt.hashSync('no-such-user', SALT_ROUNDS);

export interface AuthUser {
  id: string;
  role: Role;
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): AuthUser {
  try {
    const { sub, role } = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) as JwtPayload;
    if (!sub) throw new Error('Token has no user id');
    return { id: sub, role };
  } catch {
    throw AppError.unauthorized('Invalid or expired token');
  }
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function withToken(user: UserDocument) {
  return { user, token: signToken({ id: user.id, role: user.role }) };
}

/** Always creates a regular user. Admins come from ensureAdmin or are promoted by another admin. */
export async function register({ username, email, password }: RegisterInput) {
  if (await User.exists({ $or: [{ email }, { username }] })) {
    throw AppError.conflict('Email or username already in use');
  }
  return withToken(await User.create({ username, email, password: await hashPassword(password), role: 'user' }));
}

export async function login({ email, password }: LoginInput) {
  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = await comparePassword(password, user?.password ?? DUMMY_HASH);
  // the same message in both cases, so it does not reveal which emails are registered
  if (!user || !passwordMatches) throw AppError.unauthorized('Invalid email or password');
  return withToken(user);
}

/** Creates the admin account from the ADMIN_* variables if it does not exist yet. */
export async function ensureAdmin({ username, email, password } = config.admin): Promise<UserDocument | null> {
  if (!email || !password) return null;

  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing?.role === 'admin') return existing;
  // promoting this user would give admin rights to whoever registered with the admin email first
  if (existing) throw new Error('ADMIN_EMAIL or ADMIN_USERNAME is already used by a regular user');

  return User.create({ username, email, password: await hashPassword(password), role: 'admin' });
}
