import { z } from 'zod';

import { toUkE164 } from '@/shared/lib/validation/uk-phone';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const freeTimesSchema = z.object({
  slug: z.string().max(60),
  serviceId: z.uuid(),
  date: z.iso.date(),
});

/** Who is asking, shared by the booking form and the message form. */
export const contactFields = {
  slug: z.string().max(60),
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .max(30)
    .transform(
      (value, ctx) =>
        toUkE164(value) ?? (ctx.addIssue({ code: 'custom', message: 'phone' }), z.NEVER),
    ),
  email: z
    .email()
    .max(120)
    .transform((value) => value.toLowerCase()),
  // A field people never see. Bots fill it in.
  website: z.string().max(200),
  turnstileToken: z.string().max(2048),
};

export const bookingRequestSchema = z.object({
  ...contactFields,
  serviceId: z.uuid(),
  staffId: z.uuid(),
  date: z.iso.date(),
  time,
  idempotencyKey: z.uuid(),
});
export type BookingRequest = z.infer<typeof bookingRequestSchema>;
