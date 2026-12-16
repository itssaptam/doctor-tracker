import { Doctor } from '../models/Doctor.js';
import { Patient } from '../models/Patient.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const TOP_DOCTORS = 10;
const TOP_CONDITIONS = 8;

/**
 * Dashboard analytics. Every metric is its own small aggregation, run in
 * parallel; each one starts with an indexed $match/$group so none of them
 * needs a full collection scan of documents (totals use collection metadata).
 */
export async function getOverview(req, res) {
  const { days, tz } = req.valid.query;
  const now = new Date();
  const since = new Date(now.getTime() - days * DAY_MS);
  const prevSince = new Date(since.getTime() - days * DAY_MS);
  const bucketFormat = days > 90 ? '%Y-%m' : '%Y-%m-%d';

  const timeline = (Model) =>
    Model.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: bucketFormat, date: '$createdAt', timezone: tz } }, count: { $sum: 1 } } },
    ]);

  const [
    totalDoctors,
    totalPatients,
    newPatients,
    prevNewPatients,
    newDoctors,
    patientTimeline,
    doctorTimeline,
    [doctorStats],
    topConditions,
    conditionCount,
    doctorsBySpecialization,
  ] = await Promise.all([
    Doctor.estimatedDocumentCount(),
    Patient.estimatedDocumentCount(),
    Patient.countDocuments({ createdAt: { $gte: since } }),
    Patient.countDocuments({ createdAt: { $gte: prevSince, $lt: since } }),
    Doctor.countDocuments({ createdAt: { $gte: since } }),
    timeline(Patient),
    timeline(Doctor),
    // One pass over patients grouped by doctor feeds both the top-doctors
    // chart and the per-specialization breakdown.
    Patient.aggregate([
      { $group: { _id: '$doctor', count: { $sum: 1 } } },
      { $lookup: { from: 'doctors', localField: '_id', foreignField: '_id', as: 'doctor', pipeline: [{ $project: { name: 1, specialization: 1 } }] } },
      { $unwind: '$doctor' },
      {
        $facet: {
          top: [
            { $sort: { count: -1, 'doctor.name': 1 } },
            { $limit: TOP_DOCTORS },
            { $project: { _id: 0, doctorId: '$_id', name: '$doctor.name', specialization: '$doctor.specialization', count: 1 } },
          ],
          bySpecialization: [{ $group: { _id: '$doctor.specialization', patients: { $sum: '$count' } } }],
        },
      },
    ]),
    Patient.aggregate([
      { $group: { _id: '$condition', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: TOP_CONDITIONS },
      { $project: { _id: 0, condition: '$_id', count: 1 } },
    ]),
    Patient.distinct('condition').then((c) => c.length),
    Doctor.aggregate([{ $group: { _id: '$specialization', doctors: { $sum: 1 } } }]),
  ]);

  // Merge both time series into one list of buckets (gaps are filled by the client,
  // which knows how to render dates in the user's locale).
  const buckets = new Map();
  for (const { _id, count } of patientTimeline) buckets.set(_id, { date: _id, patients: count, doctors: 0 });
  for (const { _id, count } of doctorTimeline) {
    const bucket = buckets.get(_id) ?? { date: _id, patients: 0, doctors: 0 };
    bucket.doctors = count;
    buckets.set(_id, bucket);
  }

  // Doctors and patients per specialization, largest patient load first.
  const patientsBySpec = new Map(doctorStats.bySpecialization.map((s) => [s._id, s.patients]));
  const specializations = doctorsBySpecialization
    .map((s) => ({ specialization: s._id, doctors: s.doctors, patients: patientsBySpec.get(s._id) ?? 0 }))
    .sort((a, b) => b.patients - a.patients || a.specialization.localeCompare(b.specialization));

  res.json({
    data: {
      range: { days, since, until: now, bucket: days > 90 ? 'month' : 'day' },
      totals: {
        doctors: totalDoctors,
        patients: totalPatients,
        newPatients,
        prevNewPatients,
        newDoctors,
        avgPatientsPerDoctor: totalDoctors ? Number((totalPatients / totalDoctors).toFixed(1)) : 0,
        conditions: conditionCount,
      },
      timeline: [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date)),
      patientsPerDoctor: doctorStats.top,
      topConditions,
      specializations,
    },
  });
}

/**
 * Public, unauthenticated headline numbers for the landing page. Counts only:
 * no names, contacts or other patient data ever leave through this route.
 */
export async function getPublicSummary(_req, res) {
  const [doctors, patients, specializations, hospitals, conditions] = await Promise.all([
    Doctor.estimatedDocumentCount(),
    Patient.estimatedDocumentCount(),
    Doctor.distinct('specialization').then((v) => v.length),
    Doctor.distinct('hospital').then((v) => v.length),
    Patient.distinct('condition').then((v) => v.length),
  ]);
  // Overrides the /api no-store default: these numbers are public and change slowly.
  res.set('Cache-Control', 'public, max-age=60, s-maxage=300');
  res.json({ data: { doctors, patients, specializations, hospitals, conditions } });
}
