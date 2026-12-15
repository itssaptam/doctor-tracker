import { z } from 'zod';

const isValidTimeZone = (tz) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const overviewSchema = {
  query: z.object({
    days: z.coerce.number().int().refine((d) => [7, 30, 90, 365].includes(d), 'Unsupported range').default(30),
    tz: z.string().refine(isValidTimeZone, 'Invalid time zone').default('UTC'),
  }),
};
