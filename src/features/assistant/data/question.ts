import { z } from 'zod';

export const DAYS = [
  'today',
  'tomorrow',
  'soon',
  'this_week',
  'next_week',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
] as const;
export const FOCUSES = ['summary', 'visits', 'allergies', 'medical'] as const;
export const LISTS = ['recall', 'missed', 'upcoming'] as const;
export const METRICS = [
  'appointments',
  'new_patients',
  'cancellations',
  'missed',
  'revenue',
] as const;
export const PERIODS = ['today', 'this_week', 'this_month', 'last_month'] as const;
export const PARTS = ['any', 'morning', 'afternoon'] as const;

export type Day = (typeof DAYS)[number];
export type Metric = (typeof METRICS)[number];
export type CountMetric = Exclude<Metric, 'revenue'>;
export type Period = (typeof PERIODS)[number];

const ref = z.string().max(40).nullish();

/**
 * What staff can ask Molly. The model only ever chooses one of these and fills its
 * blanks; the answer itself is read from the database in code.
 */
export const questionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('free_slots'),
    service: ref,
    clinician: ref,
    day: z.enum(DAYS).catch('soon'),
    part: z.enum(PARTS).catch('any'),
  }),
  z.object({ kind: z.literal('diary'), day: z.enum(DAYS).catch('today'), clinician: ref }),
  z.object({
    kind: z.literal('patient'),
    name: z.string().trim().max(60).nullish(),
    focus: z.enum(FOCUSES).catch('summary'),
  }),
  z.object({ kind: z.literal('patient_list'), list: z.enum(LISTS) }),
  z.object({
    kind: z.literal('stat'),
    metric: z.enum(METRICS),
    period: z.enum(PERIODS).catch('this_month'),
  }),
  z.object({ kind: z.literal('waiting_list') }),
  z.object({ kind: z.literal('unknown') }),
]);

export type Question = z.infer<typeof questionSchema>;
