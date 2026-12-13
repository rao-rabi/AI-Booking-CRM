import { z } from 'zod';

const id = z.uuid();

export const addEntrySchema = z.object({
  customerId: id,
  serviceId: id,
  staffId: z.union([id, z.literal('')]).transform((v) => v || null),
  partOfDay: z.enum(['any', 'morning', 'afternoon']),
  note: z.string().trim().max(200, 'Keep the note under 200 characters.'),
});

export const entrySchema = z.object({ entryId: id });

export const fillGapSchema = z.object({ entryId: id, gapBookingId: id, idempotencyKey: id });
