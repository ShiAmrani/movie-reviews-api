import { createApp } from './app';
import { config } from './config/env';
import { connectDB } from './config/db';

async function main() {
  await connectDB(config.mongoUri);
  console.log('Connected to MongoDB');

  createApp().listen(config.port, () => {
    console.log(`Server listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
