import {
  BookingClashError,
  type BookingRepo,
  type BookingResult,
  type NewBooking,
} from '../data/booking-repo';
import { planSlot } from './schedule-check';

export type CreateBookingInput = {
  customerId: string;
  staffId: string;
  serviceId: string;
  startsAt: Date;
  idempotencyKey: string;
};

type Hold = Pick<NewBooking, 'status' | 'confirmTokenHash'>;

/**
 * Staff bookings are confirmed straight away. A repeated request with the same
 * key returns the first result instead of booking twice.
 */
export function createBooking(repo: BookingRepo, input: CreateBookingInput, now: Date) {
  return once(repo, input, now, { status: 'confirmed' });
}

/**
 * Public bookings stay pending, holding the slot, until the patient opens the emailed
 * link. Unconfirmed ones are released after 15 minutes by expireStalePending.
 */
export function createPublicBooking(
  repo: BookingRepo,
  input: CreateBookingInput & { confirmTokenHash: string },
  now: Date,
) {
  return once(repo, input, now, { status: 'pending', confirmTokenHash: input.confirmTokenHash });
}

async function once(
  repo: BookingRepo,
  input: CreateBookingInput,
  now: Date,
  hold: Hold,
): Promise<BookingResult> {
  if (!(await repo.claimIdempotencyKey(input.idempotencyKey))) {
    return (
      (await repo.findIdempotentResult(input.idempotencyKey)) ?? {
        ok: false,
        reason: 'in_progress',
      }
    );
  }

  const result = await book(repo, input, now, hold);
  await repo.saveIdempotentResult(input.idempotencyKey, result);
  return result;
}

async function book(
  repo: BookingRepo,
  input: CreateBookingInput,
  now: Date,
  hold: Hold,
): Promise<BookingResult> {
  await repo.expireStalePending(input.staffId, now);
  const planned = await planSlot(repo, input, now);
  if (!planned.ok) return planned;

  try {
    const bookingId = await repo.insertBooking({
      customerId: input.customerId,
      staffId: input.staffId,
      serviceId: input.serviceId,
      startsAt: input.startsAt,
      endsAt: planned.endsAt,
      ...hold,
    });
    return { ok: true, bookingId };
  } catch (error) {
    // Another request took the slot between our check and the insert.
    if (error instanceof BookingClashError) return { ok: false, reason: 'clash' };
    throw error;
  }
}
