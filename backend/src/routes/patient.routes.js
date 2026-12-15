import { Router } from 'express';
import * as patients from '../controllers/patient.controller.js';
import { validate } from '../middleware/validate.js';
import { listPatientsSchema, patientIdSchema, updatePatientSchema } from '../validators/patient.js';

const router = Router();

router.get('/', validate(listPatientsSchema), patients.listPatients);
router.get('/meta', patients.getPatientMeta);
router.patch('/:id', validate(updatePatientSchema), patients.updatePatient);
router.delete('/:id', validate(patientIdSchema), patients.deletePatient);

export default router;
