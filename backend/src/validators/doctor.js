import { z } from 'zod';
import { email, idParams, listQuery, name, optionalString, phone } from './common.js';

export const createDoctorSchema = {
  body: z.object({
    name,
    specialization: z.string().trim().min(2, 'Must be at least 2 characters').max(80),
    hospital: z.string().trim().min(2, 'Must be at least 2 characters').max(120),
    phone,
    email,
  }),
};

export const listDoctorsSchema = {
  query: listQuery.safeExtend({ specialization: optionalString, hospital: optionalString }),
};

export const doctorIdSchema = { params: idParams };
