import mongoose from 'mongoose';
import { tokenize } from '../utils/search.js';

export const GENDERS = ['male', 'female', 'other'];

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    age: { type: Number, required: true, min: 0, max: 130 },
    gender: { type: String, required: true, enum: GENDERS },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, lowercase: true, trim: true },
    condition: { type: String, required: true, trim: true, maxlength: 80 },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    searchTokens: { type: [String], select: false },
  },
  { timestamps: true, versionKey: false },
);

export const patientTokens = (p) => tokenize(p.name, p.email, p.phone, p.condition);

patientSchema.pre('validate', function setSearchTokens() {
  this.searchTokens = patientTokens(this);
});

// A doctor's patient list (and patients-per-doctor aggregation).
patientSchema.index({ doctor: 1, createdAt: -1 });
// Default listing, date-range filters and time-series stats.
patientSchema.index({ createdAt: -1 });
// Condition filter + condition breakdown.
patientSchema.index({ condition: 1, createdAt: -1 });
patientSchema.index({ gender: 1, createdAt: -1 });
patientSchema.index({ name: 1 });
patientSchema.index({ searchTokens: 1 });

export const Patient = mongoose.models.Patient || mongoose.model('Patient', patientSchema);
