import dotenv from 'dotenv';

dotenv.config({ quiet: true });

type Env = Record<string, string | undefined>;

export function loadConfig(env: Env = process.env) {
  return {
    port: Number(env.PORT) || 3000,
    mongoUri: env.MONGO_URI || 'mongodb://127.0.0.1:27017/movie-reviews',
  };
}

export const config = loadConfig();
