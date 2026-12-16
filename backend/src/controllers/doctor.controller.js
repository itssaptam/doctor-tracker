import mongoose from 'mongoose';
import { Doctor } from '../models/Doctor.js';
import { Patient } from '../models/Patient.js';
import { ApiError } from '../utils/ApiError.js';
import { buildSearchFilter } from '../utils/search.js';
import { dateRangeFilter, paginate } from '../utils/query.js';

const DOCTOR_FIELDS = 'name specialization hospital phone email createdAt updatedAt';
const PATIENT_FIELDS = 'name age gender phone email condition doctor createdAt updatedAt';

async function ensureDoctor(id) {
  const doctor = await Doctor.findById(id, DOCTOR_FIELDS).lean();
  if (!doctor) throw ApiError.notFound('Doctor not found');
  return doctor;
}

/** Patient counts for a page of doctors in a single indexed aggregation. */
async function patientCounts(doctorIds) {
  const rows = await Patient.aggregate([
    { $match: { doctor: { $in: doctorIds } } },
    { $group: { _id: '$doctor', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [r._id.toString(), r.count]));
}

export async function listDoctors(req, res) {
  const { page, limit, sort, search, specialization, hospital, from, to } = req.valid.query;
  const filter = {
    ...buildSearchFilter(search),
    ...(specialization && { specialization }),
    ...(hospital && { hospital }),
    ...dateRangeFilter(from, to),
  };

  const result = await paginate(Doctor, filter, { page, limit, sort, projection: DOCTOR_FIELDS });
  const counts = await patientCounts(result.data.map((d) => d._id));
  result.data = result.data.map((d) => ({ ...d, patientCount: counts.get(d._id.toString()) ?? 0 }));

  res.json(result);
}

export async function getDoctorMeta(_req, res) {
  const [specializations, hospitals] = await Promise.all([
    Doctor.distinct('specialization'),
    Doctor.distinct('hospital'),
  ]);
  res.json({ data: { specializations: specializations.sort(), hospitals: hospitals.sort() } });
}

/** Lightweight id/name list for pickers. */
export async function getDoctorOptions(_req, res) {
  const doctors = await Doctor.find({}, 'name specialization').sort({ name: 1 }).lean();
  res.json({ data: doctors });
}

export async function getDoctor(req, res) {
  const doctor = await ensureDoctor(req.valid.params.id);
  const patientCount = await Patient.countDocuments({ doctor: doctor._id });
  res.json({ data: { ...doctor, patientCount } });
}

const RECENT_DAYS = 30;

/**
 * Caseload insights for one doctor's profile header, in a single aggregation.
 * The $match uses the {doctor, createdAt} index, so only this doctor's patients are read.
 */
export async function getDoctorStats(req, res) {
  const { id } = req.valid.params;
  await ensureDoctor(id);
  const since = new Date(Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000);

  const [result] = await Patient.aggregate([
    { $match: { doctor: new mongoose.Types.ObjectId(id) } },
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              averageAge: { $avg: '$age' },
              recent: { $sum: { $cond: [{ $gte: ['$createdAt', since] }, 1, 0] } },
            },
          },
        ],
        topConditions: [
          { $group: { _id: '$condition', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 3 },
        ],
      },
    },
  ]);

  const summary = result.summary[0];
  res.json({
    data: {
      totalPatients: summary?.total ?? 0,
      newPatients: summary?.recent ?? 0,
      recentDays: RECENT_DAYS,
      averageAge: summary ? Math.round(summary.averageAge) : null,
      topConditions: result.topConditions.map((c) => ({ condition: c._id, count: c.count })),
    },
  });
}

export async function createDoctor(req, res) {
  const doctor = await Doctor.create(req.valid.body);
  const { searchTokens: _omit, ...data } = doctor.toObject();
  res.status(201).json({ data: { ...data, patientCount: 0 } });
}

export async function listDoctorPatients(req, res) {
  const { id } = req.valid.params;
  const { page, limit, sort, search, from, to } = req.valid.query;
  await ensureDoctor(id);

  const filter = { doctor: id, ...buildSearchFilter(search), ...dateRangeFilter(from, to) };
  res.json(await paginate(Patient, filter, { page, limit, sort, projection: PATIENT_FIELDS }));
}

export async function addDoctorPatient(req, res) {
  const { id } = req.valid.params;
  await ensureDoctor(id);
  const patient = await Patient.create({ ...req.valid.body, doctor: id });
  const { searchTokens: _omit, ...data } = patient.toObject();
  res.status(201).json({ data });
}

export async function removeDoctorPatient(req, res) {
  const { id, patientId } = req.valid.params;
  const deleted = await Patient.findOneAndDelete({ _id: patientId, doctor: id }, { projection: { _id: 1 } });
  if (!deleted) throw ApiError.notFound('Patient not found for this doctor');
  res.status(204).end();
}
