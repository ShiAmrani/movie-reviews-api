// Runs the server with a temporary in-memory MongoDB, so no local MongoDB install is needed.
// All data is lost when the process stops.
import { MongoMemoryServer } from 'mongodb-memory-server';

async function main() {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri('movie-reviews');
  // demo admin, for local use only
  process.env.ADMIN_EMAIL ??= 'admin@example.com';
  process.env.ADMIN_PASSWORD ??= 'admin123';
  await import('../src/server');
}

main();
