import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB(uri = env.MONGODB_URI) {
  mongoose.set('strictQuery', true);
  // Build indexes automatically outside production; in production they are
  // created by `syncIndexes()` at startup so deploys stay predictable.
  mongoose.set('autoIndex', !env.isProd);
  await mongoose.connect(uri, { maxPoolSize: 20, serverSelectionTimeoutMS: 5000 });
  return mongoose.connection;
}

export function disconnectDB() {
  return mongoose.disconnect();
}
