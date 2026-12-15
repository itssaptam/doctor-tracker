import { z } from 'zod';
import { GENDERS } from '../models/Patient.js';
import { email, idParams, listQuery, name, objectId, optionalString, phone } from './common.js';

const patientFields = z.object({
  name,
  age: z.coerce.number().int('Age must be a whole number').min(0).max(130),
  gender: z.enum(GENDERS, { message: 'Select a gender' }),
  phone,
  email: z.union([z.literal(''), email]).optional().transform((v) => v || undefined),
  condition: z.string().trim().min(2, 'Must be at least 2 characters').max(80),
});

export const createPatientSchema = {
  params: idParams,
  body: patientFields,
};

export const updatePatientSchema = {
  params: idParams,
  body: patientFields
    .extend({ doctor: objectId })
    .partial()
    .refine((b) => Object.keys(b).length > 0, { message: 'Nothing to update' }),
};

export const listPatientsSchema = {
  query: listQuery.safeExtend({
    condition: optionalString,
    gender: z.enum(GENDERS).optional().or(z.literal('').transform(() => undefined)),
    doctor: objectId.optional().or(z.literal('').transform(() => undefined)),
  }),
};

export const doctorPatientsSchema = {
  params: idParams,
  query: listQuery,
};

export const doctorPatientParams = {
  params: z.object({ id: objectId, patientId: objectId }),
};

export const patientIdSchema = { params: idParams };
