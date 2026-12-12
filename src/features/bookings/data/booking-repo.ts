import type { Schedule, ServiceLength } from '@/features/availability';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'no_show' | 'cancelled';

export type BookingRecord = {
  id: string;
  staffId: string;
  serviceId: string;
  startsAt: Date;
  status: BookingStatus;
};

export type NewBooking = {
  customerId: string;
  staffId: string;
  serviceId: string;
  startsAt: Date;
  endsAt: Date;
  status: BookingStatus;
  confirmTokenHash?: string;
};

export type BookingResult =
  | { ok: true; bookingId: string }
  | {
      ok: false;
      reason:
        | 'not_found'
        | 'in_past'
        | 'outside_hours'
        | 'clash'
        | 'not_changeable'
        | 'in_progress'
        | 'not_started';
    };

/** Thrown when Postgres rejects an overlapping booking (exclusion constraint). */
export class BookingClashError extends Error {}

/** Data access for booking use cases, already scoped to one workspace. */
export interface BookingRepo {
  loadSchedule(query: {
    staffId: string;
    serviceId: string;
    around: Date;
    excludeBookingId?: string;
  }): Promise<{ schedule: Schedule; service: ServiceLength } | null>;
  findBooking(id: string): Promise<BookingRecord | null>;
  insertBooking(booking: NewBooking): Promise<string>;
  rescheduleBooking(
    id: string,
    change: { staffId: string; startsAt: Date; endsAt: Date },
  ): Promise<void>;
  setStatus(id: string, status: BookingStatus): Promise<void>;
  /** Cancels unconfirmed public bookings older than 15 minutes, so they stop holding slots. */
  expireStalePending(staffId: string, now: Date): Promise<void>;
  /** Claims a request key. False when another request already used it. */
  claimIdempotencyKey(key: string): Promise<boolean>;
  findIdempotentResult(key: string): Promise<BookingResult | null>;
  saveIdempotentResult(key: string, result: BookingResult): Promise<void>;
}
