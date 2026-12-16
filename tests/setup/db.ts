import os from 'os';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Runs the current test file against a fresh in-memory MongoDB.
 * Every test starts with empty collections.
 */
export function useTestDatabase() {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    // the MongoDB driver loads 'os' with a dynamic import, which Jest does not support
    await mongoose.connect(mongo.getUri(), { runtimeAdapters: { os } });
    // make sure unique indexes exist before tests rely on them
    await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));
  });

  afterEach(async () => {
    const collections = await mongoose.connection.db!.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });
}
