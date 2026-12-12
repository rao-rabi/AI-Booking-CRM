import { z } from 'zod';

import { parsePounds } from './money';

const optionalId = z.union([z.uuid(), z.literal('')]).transform((v) => v || null);
const pounds = (what: string) =>
  z.string().transform((v, ctx) => {
    const pence = parsePounds(v);
    if (pence === null)
      ctx.addIssue({ code: 'custom', message: `Enter the ${what} in pounds, for example 45.00.` });
    return pence ?? 0;
  });

export const clinicianSchema = z.object({
  id: optionalId,
  name: z.string().trim().min(1, 'Enter the clinician’s name.').max(80),
  role: z.enum(['dentist', 'hygienist', 'therapist']),
  gdcNumber: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{3,7}$/.test(v), { message: 'A GDC number is 3 to 7 digits.' })
    .transform((v) => v || null),
});

export const serviceSchema = z.object({
  id: optionalId,
  name: z.string().trim().min(1, 'Enter the treatment name.').max(80),
  durationMin: z.coerce.number().int().min(5).max(480).multipleOf(5),
  bufferMin: z.coerce.number().int().min(0).max(60).multipleOf(5),
  price: pounds('price'),
});

export const nhsChargesSchema = z.object({
  band1: pounds('Band 1 charge'),
  band2: pounds('Band 2 charge'),
  band3: pounds('Band 3 charge'),
  urgent: pounds('urgent charge'),
});
