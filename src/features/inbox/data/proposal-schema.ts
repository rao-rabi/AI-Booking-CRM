import { z } from 'zod';

const INTENTS = ['book', 'reschedule', 'cancel', 'question', 'other'] as const;
export type Intent = (typeof INTENTS)[number];

/**
 * What the model may answer. Services and clinicians are short refs ("s1", "c2") rather than
 * ids: fewer tokens, and a ref that is not in the list is simply ignored.
 */
export const modelAnswerSchema = z.object({
  intent: z.enum(INTENTS),
  service: z.string().max(4).nullable(),
  clinician: z.string().max(4).nullable(),
  date: z.iso.date().nullable(),
  timeOfDay: z.enum(['morning', 'afternoon', 'any']),
  // "after 3" becomes "15:00", so the search can honour it.
  notBefore: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable(),
  summary: z.string().max(200),
  // Only as written in the message; a person checks them before adding a patient.
  senderName: z.string().max(80).nullable(),
  senderPhone: z.string().max(30).nullable(),
});

// The "$schema" marker is for validators, not the model: dropped to save tokens.
export const ANSWER_JSON_SCHEMA: Record<string, unknown> = Object.fromEntries(
  Object.entries(z.toJSONSchema(modelAnswerSchema)).filter(([key]) => key !== '$schema'),
);

/** What a person sees and accepts. Every id and time in it was checked in code. */
export const proposalSchema = z.object({
  intent: z.enum(INTENTS),
  summary: z.string(),
  booking: z
    .object({
      serviceId: z.uuid(),
      serviceName: z.string(),
      staffId: z.uuid(),
      staffName: z.string(),
      date: z.iso.date(),
      time: z.string(),
    })
    .nullable(),
  reply: z.string(),
  sender: z.object({ name: z.string(), phone: z.string() }).nullable(),
});
export type Proposal = z.infer<typeof proposalSchema>;
