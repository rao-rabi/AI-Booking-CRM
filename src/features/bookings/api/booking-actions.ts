'use server';

import { zonedTime } from '@/shared/lib/time/zoned';

import {
  attendanceSchema,
  cancelBookingSchema,
  createBookingSchema,
  moveBookingSchema,
} from '../data/booking-schemas';
import { cancelBooking } from '../use-cases/cancel-booking';
import { createBooking } from '../use-cases/create-booking';
import { moveBooking } from '../use-cases/move-booking';
import { recordAttendance } from '../use-cases/record-attendance';
import { runBookingAction } from './run-booking';

export async function createBookingAction(raw: unknown) {
  return runBookingAction(createBookingSchema, raw, ({ repo, input, timeZone, now }) =>
    createBooking(
      repo,
      {
        customerId: input.customerId,
        staffId: input.staffId,
        serviceId: input.serviceId,
        startsAt: zonedTime(input.date, input.time, timeZone),
        idempotencyKey: input.idempotencyKey,
      },
      now,
    ),
  );
}

export async function moveBookingAction(raw: unknown) {
  return runBookingAction(moveBookingSchema, raw, ({ repo, input, timeZone, now }) =>
    moveBooking(
      repo,
      {
        bookingId: input.bookingId,
        staffId: input.staffId,
        startsAt: zonedTime(input.date, input.time, timeZone),
      },
      now,
    ),
  );
}

export async function cancelBookingAction(raw: unknown) {
  return runBookingAction(cancelBookingSchema, raw, ({ repo, input }) =>
    cancelBooking(repo, input.bookingId),
  );
}

export async function recordAttendanceAction(raw: unknown) {
  return runBookingAction(attendanceSchema, raw, ({ repo, input, now }) =>
    recordAttendance(repo, input, now),
  );
}
