import { z } from 'zod';
import { email } from './common.js';

export const loginSchema = {
  body: z.object({
    email,
    password: z.string().min(1, 'Password is required').max(200),
  }),
};
