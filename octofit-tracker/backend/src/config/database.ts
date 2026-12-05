import mongoose from 'mongoose';

// The environment override supports deployed databases while retaining the local exercise default.
export function mongoUri() {
  return process.env.MONGODB_URI ?? 'mongodb://localhost:27017/octofit_db';
}

export async function connectDatabase(uri = mongoUri()) {
  mongoose.set('strictQuery', true);
  return mongoose.connect(uri);
}

// Tests and the seed call this explicitly so connections do not leak across processes.
export async function disconnectDatabase() {
  await mongoose.disconnect();
}
