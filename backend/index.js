// Vercel entrypoint. Vercel's Express preset looks for a file at the project
// root that imports `express` and default-exports the app. Local development
// still runs `src/server.js` (npm run dev / npm start).
import 'express';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';
import { Doctor } from './src/models/Doctor.js';
import { Patient } from './src/models/Patient.js';
import { User } from './src/models/User.js';

// Top-level await: the function instance connects to MongoDB once on cold
// start, and warm invocations reuse the connection. In production, indexes
// (including the unique email ones) are built here, as src/server.js does.
await connectDB();
if (process.env.NODE_ENV === 'production') {
  await Promise.all([User.syncIndexes(), Doctor.syncIndexes(), Patient.syncIndexes()]);
}

export default createApp();
