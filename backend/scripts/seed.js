/**
 * Seeds the admin account and fictional demo data.
 *
 *   npm run seed          Create the admin if missing; add demo data if the DB is empty (dev only).
 *   npm run seed:reset    Wipe doctors & patients and regenerate demo data.
 *                         Refused in production and on any database not named *-dev / *-test.
 *   npm run seed:demo     Production opt-in: add demo data, only into an empty database.
 *
 * Flags: --reset, --demo, --reset-admin-password (overwrite an existing admin's password).
 * Nothing here runs on server start or deploy; it only runs when invoked by hand.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Doctor, doctorTokens } from '../src/models/Doctor.js';
import { Patient, patientTokens } from '../src/models/Patient.js';

const args = new Set(process.argv.slice(2));
const RESET = args.has('--reset');
const DEMO = args.has('--demo');
const RESET_ADMIN_PASSWORD = args.has('--reset-admin-password');

const DOCTOR_COUNT = 28;
const PATIENT_COUNT = 650;
const DAY = 24 * 60 * 60 * 1000;
const EXAMPLE_PASSWORD = 'Admin@12345';
const RESETTABLE_DB = /-(dev|test)$/;

// ---------------------------------------------------------------------------
// Fictional demo data. Deterministic PRNG so every seed produces the same set.
// Emails use the reserved `.example` domain and phones the 555-01xx range that
// is reserved for fiction, so nothing can belong to a real person.
// ---------------------------------------------------------------------------
let state = 20261216;
const rand = () => ((state = (state * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

const FEMALE = ['Maya', 'Sofia', 'Priya', 'Amelia', 'Zara', 'Chloe', 'Hana', 'Isla', 'Grace', 'Fatima', 'Nora', 'Elena', 'Ava', 'Mia', 'Clara', 'Leah', 'Ananya', 'Olivia', 'Emma', 'Aisha', 'Lucia', 'Yuki', 'Ines', 'Naomi', 'Freya', 'Meera', 'Sara', 'Layla', 'Rosa', 'Ivy', 'Kavya', 'Ella', 'Amara', 'Lina', 'Tara', 'Julia', 'Noor', 'Mei', 'Alice', 'Diya'];
const MALE = ['Aarav', 'Liam', 'Noah', 'Ethan', 'Lucas', 'Omar', 'Mateo', 'Daniel', 'Ravi', 'Leo', 'Samuel', 'Kenji', 'Arjun', 'Diego', 'Yusuf', 'Ishaan', 'Oliver', 'Hugo', 'Kabir', 'Elias', 'Marco', 'Tariq', 'Jonas', 'Felix', 'Rohan', 'Adam', 'Theo', 'Hiro', 'Andre', 'Vikram', 'Luca', 'Isaac', 'Malik', 'Nikhil', 'Oscar', 'Rafael', 'Sami', 'Tomas', 'Kian', 'Dev'];
const LAST = ['Sharma', 'Patel', 'Johnson', 'Garcia', 'Chen', 'Williams', 'Khan', 'Nguyen', 'Brown', 'Rossi', 'Kim', 'Silva', 'Müller', 'Das', 'Okafor', 'Martin', 'Singh', 'Lopez', 'Tanaka', 'Wilson', 'Ahmed', 'Costa', 'Reddy', 'Evans', 'Iyer', 'Novak', 'Fischer', 'Moreau', 'Haddad', 'Mensah', 'Sato', 'Larsen', 'Romero', 'Kapoor', 'Ward', 'Bianchi', 'Park', 'Hughes', 'Mehta', 'Dubois', 'Nair', 'Hassan', 'Clarke', 'Varga', 'Ortiz', 'Ali', 'Bose', 'Young', 'Fernandes', 'Yamamoto'];

const SPECIALIZATIONS = {
  Cardiology: ['Hypertension', 'Arrhythmia', 'Coronary Artery Disease', 'Heart Failure'],
  Endocrinology: ['Type 2 Diabetes', 'Hypothyroidism', 'Type 1 Diabetes'],
  Neurology: ['Migraine', 'Epilepsy', 'Parkinson’s Disease'],
  Orthopedics: ['Osteoarthritis', 'Fracture', 'Lower Back Pain'],
  Pediatrics: ['Asthma', 'Bronchiolitis', 'Ear Infection'],
  Dermatology: ['Eczema', 'Psoriasis', 'Acne'],
  Pulmonology: ['Asthma', 'COPD', 'Pneumonia'],
  'General Medicine': ['Hypertension', 'Type 2 Diabetes', 'Influenza', 'Anemia'],
  Psychiatry: ['Anxiety Disorder', 'Depression', 'Insomnia'],
  Gastroenterology: ['GERD', 'IBS', 'Gastritis'],
};

// Which specialties each (fictional) hospital offers; `null` = general hospital.
const HOSPITALS = {
  'City General Hospital': null,
  'Riverside Medical Center': null,
  'Lakeview Clinic': ['Dermatology', 'Psychiatry', 'General Medicine', 'Endocrinology', 'Gastroenterology', 'Orthopedics'],
  'Greenfield Health Center': ['General Medicine', 'Endocrinology', 'Dermatology', 'Psychiatry', 'Neurology', 'Gastroenterology'],
  'Sunrise Heart Institute': ['Cardiology', 'Pulmonology'],
  'Northside Children’s Hospital': ['Pediatrics'],
};
const hospitalFor = (spec) => pick(Object.keys(HOSPITALS).filter((h) => !HOSPITALS[h] || HOSPITALS[h].includes(spec)));

/** Draws values until an unused one comes up, so names/phones never repeat. */
function uniqueFrom(generate) {
  const used = new Set();
  return (...a) => {
    for (;;) {
      const value = generate(...a);
      if (!used.has(value)) {
        used.add(value);
        return value;
      }
    }
  };
}

const uniqueName = uniqueFrom((gender = rand() < 0.5 ? 'female' : 'male') =>
  `${pick(gender === 'female' ? FEMALE : MALE)} ${pick(LAST)}`,
);
const uniquePhone = uniqueFrom(() => `+1 ${int(201, 989)}-555-01${String(int(0, 99)).padStart(2, '0')}`);
const slug = (name) => name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '.');

function buildDoctors(now) {
  const specs = Object.keys(SPECIALIZATIONS);
  return Array.from({ length: DOCTOR_COUNT }, (_, i) => {
    const person = uniqueName();
    const specialization = specs[i % specs.length];
    const createdAt = new Date(now - int(20, 420) * DAY - int(0, DAY));
    const doc = {
      _id: new mongoose.Types.ObjectId(),
      name: `Dr. ${person}`,
      specialization,
      hospital: hospitalFor(specialization),
      phone: uniquePhone(),
      email: `${slug(person)}@clinic.example`,
      createdAt,
      updatedAt: createdAt,
    };
    return { ...doc, searchTokens: doctorTokens(doc) };
  });
}

function buildPatients(doctors, now) {
  return Array.from({ length: PATIENT_COUNT }, () => {
    const doctor = pick(doctors);
    const gender = rand() < 0.03 ? 'other' : pick(['female', 'male']);
    const name = uniqueName(gender === 'other' ? undefined : gender);
    // Skew registrations towards recent dates so the dashboard shows growth.
    const span = now - doctor.createdAt.getTime();
    const createdAt = new Date(now - span * rand() ** 1.3);
    const age = doctor.specialization === 'Pediatrics' ? int(1, 16) : int(18, 88);
    const doc = {
      name,
      age,
      gender,
      phone: uniquePhone(),
      // Adults only, and not everyone shares an email.
      ...(age >= 18 && rand() < 0.8 && { email: `${slug(name)}@mail.example` }),
      condition: pick(SPECIALIZATIONS[doctor.specialization]),
      doctor: doctor._id,
      createdAt,
      updatedAt: createdAt,
    };
    return { ...doc, searchTokens: patientTokens(doc) };
  });
}

// ---------------------------------------------------------------------------

class Refusal extends Error {}

function checkGuards(dbName) {
  if (RESET && env.isProd) throw new Refusal('--reset is not allowed when NODE_ENV=production.');
  if (RESET && !RESETTABLE_DB.test(dbName)) {
    throw new Refusal(`--reset only runs on databases named *-dev or *-test (this one is "${dbName}").`);
  }
  if (env.isProd && !process.env.ADMIN_PASSWORD) throw new Refusal('ADMIN_PASSWORD must be set in production.');
  if (env.isProd && process.env.ADMIN_PASSWORD === EXAMPLE_PASSWORD && process.env.ALLOW_PUBLIC_DEMO_PASSWORD !== 'true') {
    throw new Refusal(
      'ADMIN_PASSWORD is the public example password. Choose a private one, or set ALLOW_PUBLIC_DEMO_PASSWORD=true if it is meant to be shared with reviewers.',
    );
  }
}

async function ensureAdmin() {
  const { ADMIN_NAME = 'Admin', ADMIN_EMAIL = 'admin@doctortracker.dev', ADMIN_PASSWORD = EXAMPLE_PASSWORD } = process.env;
  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });

  if (!existing) {
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
    console.log(`Admin created: ${ADMIN_EMAIL}`);
  } else if (RESET_ADMIN_PASSWORD) {
    existing.password = ADMIN_PASSWORD;
    await existing.save();
    console.log(`Admin password reset: ${existing.email}`);
  } else {
    console.log(`Admin exists, left unchanged: ${existing.email}`);
  }
}

async function seedDemoData() {
  if (env.isProd && !DEMO) {
    console.log('Production: demo data skipped (run `npm run seed:demo` to add it to an empty database).');
    return;
  }

  if (RESET) {
    const [d, p] = await Promise.all([Doctor.deleteMany({}), Patient.deleteMany({})]);
    console.log(`Cleared ${d.deletedCount} doctors and ${p.deletedCount} patients`);
  }

  const [doctors, patients] = await Promise.all([Doctor.countDocuments(), Patient.countDocuments()]);
  if (doctors || patients) {
    console.log(`Database already has ${doctors} doctors and ${patients} patients: demo data not added.`);
    return;
  }

  const now = Date.now();
  const newDoctors = buildDoctors(now);
  const newPatients = buildPatients(newDoctors, now);
  // Raw driver inserts keep the historical createdAt values intact.
  await Doctor.collection.insertMany(newDoctors);
  await Patient.collection.insertMany(newPatients);
  console.log(`Inserted ${newDoctors.length} doctors and ${newPatients.length} patients`);
}

async function seed() {
  const conn = await connectDB();
  console.log(`Target: database "${conn.name}" on ${conn.host} (NODE_ENV=${env.NODE_ENV})`);
  checkGuards(conn.name); // before any write

  await Promise.all([User.init(), Doctor.init(), Patient.init()]); // ensure indexes exist
  await ensureAdmin();
  await seedDemoData();
}

seed()
  .catch((err) => {
    console.error(err instanceof Refusal ? `Refused: ${err.message}` : `Seed failed: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
