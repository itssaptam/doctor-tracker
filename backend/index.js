// Vercel entrypoint. Vercel's Express preset looks for a file at the project
// root that imports `express` and default-exports the app. Local development
// still runs `src/server.js` (npm run dev / npm start).
import 'express';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';

// Top-level await: the function instance connects to MongoDB once on cold
// start, and warm invocations reuse the connection.
await connectDB();

export default createApp();
