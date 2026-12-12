import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

import {
  BookingClashError,
  type BookingRecord,
  type BookingRepo,
  type BookingResult,
  type NewBooking,
} from '../data/booking-repo';

type StoredBooking = BookingRecord & NewBooking;

const HOURS: WeeklyHours = { mon: [{ opens: '09:00', closes: '17:00' }] };
const SERVICES: Record<string, { durationMin: number; bufferMin: number }> = {
  'check-up': { durationMin: 30, bufferMin: 0 },
  hygiene: { durationMin: 45, bufferMin: 15 },
};

/** In-memory stand-in that rejects overlaps the way the database constraint does. */
export function createFakeBookingRepo() {
  const bookings: StoredBooking[] = [];
  const keys = new Map<string, BookingResult | null>();
  const live = (b: StoredBooking) => b.status !== 'cancelled';
  const clashes = (a: StoredBooking | NewBooking, ignoreId?: string) =>
    bookings.some(
      (b) =>
        b.id !== ignoreId &&
        live(b) &&
        b.staffId === a.staffId &&
        b.startsAt < a.endsAt &&
        a.startsAt < b.endsAt,
    );

  const repo: BookingRepo = {
    loadSchedule: async ({ staffId, serviceId, excludeBookingId }) => {
      const service = SERVICES[serviceId];
      if (!service || !['hughes', 'patel'].includes(staffId)) return null;
      return {
        service,
        schedule: {
          timeZone: 'Europe/London',
          openingHours: HOURS,
          staff: [{ id: staffId, workingHours: HOURS }],
          bookings: bookings
            .filter((b) => live(b) && b.id !== excludeBookingId)
            .map((b) => ({ ...b, bufferMin: SERVICES[b.serviceId]?.bufferMin ?? 0 })),
        },
      };
    },
    findBooking: async (id) => bookings.find((b) => b.id === id) ?? null,
    insertBooking: async (booking) => {
      if (clashes(booking)) throw new BookingClashError();
      const id = `booking-${bookings.length + 1}`;
      bookings.push({ ...booking, id });
      return id;
    },
    rescheduleBooking: async (id, change) => {
      const booking = bookings.find((b) => b.id === id)!;
      if (clashes({ ...booking, ...change }, id)) throw new BookingClashError();
      Object.assign(booking, change);
    },
    setStatus: async (id, status) => {
      bookings.find((b) => b.id === id)!.status = status;
    },
    expireStalePending: async () => {},
    claimIdempotencyKey: async (key) => {
      if (keys.has(key)) return false;
      keys.set(key, null);
      return true;
    },
    findIdempotentResult: async (key) => keys.get(key) ?? null,
    saveIdempotentResult: async (key, result) => {
      keys.set(key, result);
    },
  };
  return { repo, bookings };
}
