import { z } from 'zod';

import { toUkE164 } from '@/shared/lib/validation/uk-phone';

import { normaliseNhsNumber } from './nhs-number';
import { RECALL_CHOICES } from './recall-choices';
import { CONDITIONS, isAdultTooth } from './tooth-chart';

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
  recallMonths: z
    .union([z.literal(''), z.enum(RECALL_CHOICES.map(String))])
    .transform((v) => (v === '' ? null : Number(v))),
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

export const chartEntrySchema = z.object({
  patientId,
  tooth: z.coerce.number().refine(isAdultTooth, { message: 'Choose a tooth on the chart.' }),
  condition: z.enum(CONDITIONS),
  note: text(200),
});

export const treatmentSchema = z.object({
  patientId,
  treatedOn: z
    .string()
    .refine((v) => ISO_DATE.test(v) && v <= new Date().toISOString().slice(0, 10), {
      message: 'Enter the date of the treatment, today or earlier.',
    }),
  staffId: z.union([z.uuid(), z.literal('')]).transform((v) => v || null),
  description: text(2000).min(1, 'Describe the treatment given.'),
});

const optionalEmail = z
  .union([z.literal(''), z.email().max(120)])
  .transform((value) => (value ? value.toLowerCase() : null));

/** A new patient needs a name and at least one way to reach them. */
export const newPatientSchema = z
  .object({
    name: z.string().trim().min(2, { message: 'Enter the patient’s full name.' }).max(80),
    phone: z
      .string()
      .max(30)
      .transform((value, ctx) => {
        if (value.trim() === '') return null;
        const phone = toUkE164(value);
        if (!phone)
          ctx.addIssue({ code: 'custom', message: 'Enter a UK phone number, like 07700 900123.' });
        return phone;
      }),
    email: optionalEmail,
  })
  .refine((patient) => patient.phone || patient.email, {
    message: 'Add a phone number or an email address.',
  });
