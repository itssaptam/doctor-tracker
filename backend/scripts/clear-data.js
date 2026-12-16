/**
 * Delete all doctors and patients (e.g. demo data) from the database that
 * MONGODB_URI points to. Users (the admin login) and indexes are kept.
 *
 *   MONGODB_URI="..." npm run data:clear
 *
 * Asks you to type the database name before deleting anything.
 */
import 'dotenv/config';
import readline from 'node:readline/promises';
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Set MONGODB_URI first.');
  process.exit(1);
}

await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
const db = mongoose.connection.db;
const name = db.databaseName;
const [doctors, patients] = await Promise.all([
  db.collection('doctors').countDocuments(),
  db.collection('patients').countDocuments(),
]);

console.log(`Database: "${name}" (${mongoose.connection.host})`);
console.log(`It has ${doctors} doctors and ${patients} patients. Users are not touched.`);

if (doctors + patients === 0) {
  console.log('Nothing to delete.');
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`This cannot be undone. Type the database name ("${name}") to delete them: `);
  rl.close();
  if (answer.trim() !== name) {
    console.log('Name did not match. Nothing deleted.');
  } else {
    const [d, p] = await Promise.all([
      db.collection('doctors').deleteMany({}),
      db.collection('patients').deleteMany({}),
    ]);
    console.log(`Deleted ${d.deletedCount} doctors and ${p.deletedCount} patients.`);
  }
}
await mongoose.disconnect();
