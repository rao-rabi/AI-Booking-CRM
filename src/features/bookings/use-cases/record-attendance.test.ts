import { beforeEach, describe, expect, test } from 'vitest';

import { createFakeBookingRepo } from '../testing/fake-booking-repo';
import { cancelBooking } from './cancel-booking';
import { createBooking } from './create-booking';
import { recordAttendance } from './record-attendance';

const BOOKED_AT = new Date('2026-06-01T06:00:00Z');
const AFTER = new Date('2026-06-01T12:00:00Z');
let fake: ReturnType<typeof createFakeBookingRepo>;

async function bookAtTen() {
  const result = await createBooking(
    fake.repo,
    {
      customerId: 'sam',
      staffId: 'hughes',
      serviceId: 'check-up',
      startsAt: new Date('2026-06-01T10:00:00Z'),
      idempotencyKey: crypto.randomUUID(),
    },
    BOOKED_AT,
  );
  if (!result.ok) throw new Error(result.reason);
  return result.bookingId;
}

const statusOf = (id: string) => fake.bookings.find((b) => b.id === id)?.status;

beforeEach(() => {
  fake = createFakeBookingRepo();
});

describe('recordAttendance', () => {
  test('marks a started appointment as completed', async () => {
    const id = await bookAtTen();

    const result = await recordAttendance(
      fake.repo,
      { bookingId: id, outcome: 'completed' },
      AFTER,
    );

    expect(result).toEqual({ ok: true, bookingId: id });
    expect(statusOf(id)).toBe('completed');
  });

  test('lets an FTA be corrected to completed', async () => {
    const id = await bookAtTen();
    await recordAttendance(fake.repo, { bookingId: id, outcome: 'no_show' }, AFTER);

    await recordAttendance(fake.repo, { bookingId: id, outcome: 'completed' }, AFTER);

    expect(statusOf(id)).toBe('completed');
  });

  test('refuses before the appointment has started', async () => {
    const id = await bookAtTen();

    expect(
      await recordAttendance(fake.repo, { bookingId: id, outcome: 'no_show' }, BOOKED_AT),
    ).toEqual({ ok: false, reason: 'not_started' });
    expect(statusOf(id)).toBe('confirmed');
  });

  test('refuses a cancelled appointment', async () => {
    const id = await bookAtTen();
    await cancelBooking(fake.repo, id);

    expect(
      await recordAttendance(fake.repo, { bookingId: id, outcome: 'completed' }, AFTER),
    ).toEqual({ ok: false, reason: 'not_changeable' });
  });

  test('reports an unknown appointment', async () => {
    expect(
      await recordAttendance(fake.repo, { bookingId: 'missing', outcome: 'completed' }, AFTER),
    ).toEqual({ ok: false, reason: 'not_found' });
  });
});
