import { z } from 'zod';

const id = z.uuid();
const date = z.iso.date();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const createBookingSchema = z.object({
  customerId: id,
  serviceId: id,
  staffId: id,
  date,
  time,
  idempotencyKey: z.uuid(),
});

export const moveBookingSchema = z.object({ bookingId: id, staffId: id, date, time });

export const cancelBookingSchema = z.object({ bookingId: id });

export const attendanceSchema = z.object({
  bookingId: id,
  outcome: z.enum(['completed', 'no_show']),
});
