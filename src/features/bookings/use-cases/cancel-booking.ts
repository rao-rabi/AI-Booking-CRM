import type { BookingRepo, BookingResult } from '../data/booking-repo';

/** Cancelling twice is harmless; finished appointments stay on the record. */
export async function cancelBooking(repo: BookingRepo, bookingId: string): Promise<BookingResult> {
  const booking = await repo.findBooking(bookingId);
  if (!booking) return { ok: false, reason: 'not_found' };
  if (booking.status === 'completed' || booking.status === 'no_show') {
    return { ok: false, reason: 'not_changeable' };
  }
  if (booking.status !== 'cancelled') await repo.setStatus(bookingId, 'cancelled');
  return { ok: true, bookingId };
}
