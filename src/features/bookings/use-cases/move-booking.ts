import { BookingClashError, type BookingRepo, type BookingResult } from '../data/booking-repo';
import { planSlot } from './schedule-check';

const MOVABLE = new Set(['pending', 'confirmed']);

export type MoveBookingInput = { bookingId: string; staffId: string; startsAt: Date };

export async function moveBooking(
  repo: BookingRepo,
  input: MoveBookingInput,
  now: Date,
): Promise<BookingResult> {
  const booking = await repo.findBooking(input.bookingId);
  if (!booking) return { ok: false, reason: 'not_found' };
  if (!MOVABLE.has(booking.status)) return { ok: false, reason: 'not_changeable' };

  await repo.expireStalePending(input.staffId, now);
  const planned = await planSlot(
    repo,
    { ...input, serviceId: booking.serviceId, excludeBookingId: booking.id },
    now,
  );
  if (!planned.ok) return planned;

  try {
    await repo.rescheduleBooking(booking.id, {
      staffId: input.staffId,
      startsAt: input.startsAt,
      endsAt: planned.endsAt,
    });
    return { ok: true, bookingId: booking.id };
  } catch (error) {
    if (error instanceof BookingClashError) return { ok: false, reason: 'clash' };
    throw error;
  }
}
