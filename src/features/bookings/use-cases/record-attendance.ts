import type { BookingRepo, BookingResult } from '../data/booking-repo';

export type AttendanceInput = { bookingId: string; outcome: 'completed' | 'no_show' };

// Pending bookings were never confirmed and cancelled ones never happened.
const RECORDABLE = new Set(['confirmed', 'completed', 'no_show']);

/**
 * Marks an appointment as attended or FTA (failed to attend). Either outcome can be
 * corrected later, but only once the appointment has started.
 */
export async function recordAttendance(
  repo: BookingRepo,
  input: AttendanceInput,
  now: Date,
): Promise<BookingResult> {
  const booking = await repo.findBooking(input.bookingId);
  if (!booking) return { ok: false, reason: 'not_found' };
  if (!RECORDABLE.has(booking.status)) return { ok: false, reason: 'not_changeable' };
  if (booking.startsAt > now) return { ok: false, reason: 'not_started' };
  if (booking.status !== input.outcome) await repo.setStatus(booking.id, input.outcome);
  return { ok: true, bookingId: booking.id };
}
