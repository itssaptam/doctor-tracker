import { Doctor } from '../models/Doctor.js';
import { Patient } from '../models/Patient.js';
import { ApiError } from '../utils/ApiError.js';
import { buildSearchFilter } from '../utils/search.js';
import { dateRangeFilter, paginate } from '../utils/query.js';

const PATIENT_FIELDS = 'name age gender phone email condition doctor createdAt updatedAt';
const DOCTOR_REF = { path: 'doctor', select: 'name specialization' };

export async function listPatients(req, res) {
  const { page, limit, sort, search, condition, gender, doctor, from, to } = req.valid.query;
  const filter = {
    ...buildSearchFilter(search),
    ...(condition && { condition }),
    ...(gender && { gender }),
    ...(doctor && { doctor }),
    ...dateRangeFilter(from, to),
  };

  res.json(await paginate(Patient, filter, { page, limit, sort, projection: PATIENT_FIELDS, populate: DOCTOR_REF }));
}

export async function getPatientMeta(_req, res) {
  const conditions = await Patient.distinct('condition');
  res.json({ data: { conditions: conditions.sort() } });
}

export async function updatePatient(req, res) {
  const { id } = req.valid.params;
  const updates = req.valid.body;

  const patient = await Patient.findById(id);
  if (!patient) throw ApiError.notFound('Patient not found');

  if (updates.doctor && updates.doctor !== patient.doctor.toString()) {
    const exists = await Doctor.exists({ _id: updates.doctor });
    if (!exists) throw ApiError.badRequest('Validation failed', { doctor: 'Doctor not found' });
  }

  // Explicitly clearing the optional email.
  if ('email' in req.body && !updates.email) patient.email = undefined;
  patient.set(updates);
  await patient.save(); // runs schema validation + refreshes search tokens
  await patient.populate(DOCTOR_REF);

  const { searchTokens: _omit, ...data } = patient.toObject();
  res.json({ data });
}

export async function deletePatient(req, res) {
  const deleted = await Patient.findByIdAndDelete(req.valid.params.id, { projection: { _id: 1 } });
  if (!deleted) throw ApiError.notFound('Patient not found');
  res.status(204).end();
}
