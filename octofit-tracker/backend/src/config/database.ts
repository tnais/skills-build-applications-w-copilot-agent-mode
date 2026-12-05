import mongoose from 'mongoose';

/** Return the configured MongoDB URI, falling back to the local exercise database. */
export function mongoUri() {
  return process.env.MONGODB_URI ?? 'mongodb://localhost:27017/octofit_db';
}

/**
 * Configure strict query filtering and connect to MongoDB.
 * The optional URI supports callers that need to connect to a non-default database.
 */
export async function connectDatabase(uri = mongoUri()) {
  mongoose.set('strictQuery', true);
  return mongoose.connect(uri);
}

/** Close the active Mongoose connection, including after tests or seed operations. */
export async function disconnectDatabase() {
  await mongoose.disconnect();
}
