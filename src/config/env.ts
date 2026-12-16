import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

type Env = Record<string, string | undefined>;

export function loadConfig(env: Env = process.env) {
  return {
    port: Number(env.PORT) || 3000,
    mongoUri: env.MONGO_URI || 'mongodb://127.0.0.1:27017/movie-reviews',
    // No default secret in the code: the repo is public, so anyone could forge tokens with it.
    // Without JWT_SECRET, tokens simply stop working when the server restarts.
    jwtSecret: env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
    jwtExpiresIn: env.JWT_EXPIRES_IN || '1d',
    // max login/register requests per IP in 15 minutes
    authRateLimit: Number(env.AUTH_RATE_LIMIT) || 20,
    admin: {
      username: env.ADMIN_USERNAME || 'admin',
      email: (env.ADMIN_EMAIL || '').trim().toLowerCase(),
      password: env.ADMIN_PASSWORD || '',
    },
  };
}

export const config = loadConfig();
