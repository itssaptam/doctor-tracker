import { Router } from 'express';
import * as doctors from '../controllers/doctor.controller.js';
import { validate } from '../middleware/validate.js';
import { createDoctorSchema, doctorIdSchema, listDoctorsSchema } from '../validators/doctor.js';
import { createPatientSchema, doctorPatientParams, doctorPatientsSchema } from '../validators/patient.js';

const router = Router();

router.get('/', validate(listDoctorsSchema), doctors.listDoctors);
router.post('/', validate(createDoctorSchema), doctors.createDoctor);
router.get('/meta', doctors.getDoctorMeta);
router.get('/options', doctors.getDoctorOptions);
router.get('/:id', validate(doctorIdSchema), doctors.getDoctor);
router.get('/:id/stats', validate(doctorIdSchema), doctors.getDoctorStats);
router.get('/:id/patients', validate(doctorPatientsSchema), doctors.listDoctorPatients);
router.post('/:id/patients', validate(createPatientSchema), doctors.addDoctorPatient);
router.delete('/:id/patients/:patientId', validate(doctorPatientParams), doctors.removeDoctorPatient);

export default router;
