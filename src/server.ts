import { createApp } from './app';
import { config } from './config/env';
import { connectDB } from './config/db';
import { ensureAdmin } from './services/auth.service';

async function main() {
  await connectDB(config.mongoUri);
  console.log('Connected to MongoDB');

  if (!process.env.JWT_SECRET) console.warn('JWT_SECRET is not set - logins will not survive a restart');
  const admin = await ensureAdmin();
  if (admin) console.log(`Admin account: ${admin.email}`);

  createApp().listen(config.port, () => {
    console.log(`Server listening on http://localhost:${config.port}`);
    console.log(`API documentation: http://localhost:${config.port}/api-docs`);
  });
}

main().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
