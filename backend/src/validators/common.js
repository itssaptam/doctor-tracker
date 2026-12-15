import { z } from 'zod';
import mongoose from 'mongoose';
import { sortOptions } from '../utils/query.js';

export const objectId = z
  .string()
  .refine((v) => mongoose.isValidObjectId(v), { message: 'Invalid id' });

export const name = z.string().trim().min(2, 'Must be at least 2 characters').max(100);
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]{7,20}$/, 'Enter a valid phone number');
export const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

const optionalString = z
  .string()
  .trim()
  .max(120)
  .optional()
  .transform((v) => v || undefined);

const optionalDate = z
  .union([z.literal(''), z.coerce.date()])
  .optional()
  .transform((v) => (v instanceof Date ? v : undefined));

/** Query params shared by every paginated list endpoint. */
export const listQuery = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: optionalString,
    sort: z.enum(sortOptions).default('newest'),
    from: optionalDate,
    to: optionalDate,
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" must be before "to"',
    path: ['from'],
  });

export const idParams = z.object({ id: objectId });
export { optionalString };
