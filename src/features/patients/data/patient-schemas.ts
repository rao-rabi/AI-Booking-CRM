import { z } from 'zod';

import { normaliseNhsNumber } from './nhs-number';

const patientId = z.uuid();
const text = (max: number) => z.string().trim().max(max);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const detailsSchema = z.object({
  patientId,
  patientType: z.enum(['nhs', 'private', 'plan']),
  dateOfBirth: z
    .string()
    .refine(
      (v) =>
        v === '' ||
        (ISO_DATE.test(v) && v >= '1900-01-01' && v <= new Date().toISOString().slice(0, 10)),
      {
        message: 'Enter a real date of birth.',
      },
    )
    .transform((v) => v || null),
  nhsNumber: z
    .string()
    .refine((v) => v.trim() === '' || normaliseNhsNumber(v) !== null, {
      message: 'That NHS number is not valid. Check the 10 digits.',
    })
    .transform((v) => (v.trim() === '' ? null : normaliseNhsNumber(v))),
});

export const profileSchema = z.object({
  patientId,
  conditions: text(2000),
  medications: text(2000),
  notes: text(2000),
});

export const allergySchema = z.object({
  patientId,
  substance: text(100).min(1, 'Enter what the patient is allergic to.'),
  reaction: text(200),
  severity: z.enum(['mild', 'moderate', 'severe']),
});

export const removeAllergySchema = z.object({ patientId, allergyId: z.uuid() });
