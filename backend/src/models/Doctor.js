import mongoose from 'mongoose';
import { tokenize } from '../utils/search.js';

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    specialization: { type: String, required: true, trim: true, maxlength: 80 },
    hospital: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    searchTokens: { type: [String], select: false },
  },
  { timestamps: true, versionKey: false },
);

export const doctorTokens = (d) => tokenize(d.name, d.specialization, d.hospital, d.email, d.phone);

doctorSchema.pre('validate', function setSearchTokens() {
  this.searchTokens = doctorTokens(this);
});

// Default listing (newest first) and date-range filters.
doctorSchema.index({ createdAt: -1 });
// Filter by specialization / hospital, still sorted by date.
doctorSchema.index({ specialization: 1, createdAt: -1 });
doctorSchema.index({ hospital: 1, createdAt: -1 });
// Alphabetical sort + doctor pickers.
doctorSchema.index({ name: 1 });
// Prefix search (multikey).
doctorSchema.index({ searchTokens: 1 });

export const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
