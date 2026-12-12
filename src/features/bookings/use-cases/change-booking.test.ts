import { beforeEach, describe, expect, test } from 'vitest';

import { createFakeBookingRepo } from '../testing/fake-booking-repo';
import { cancelBooking } from './cancel-booking';
import { createBooking } from './create-booking';
import { moveBooking } from './move-booking';

const NOW = new Date('2026-06-01T06:00:00Z');
const at = (time: string) => new Date(`2026-06-01T${time}:00Z`);
let fake: ReturnType<typeof createFakeBookingRepo>;

async function book(staffId: string, time: string) {
  const result = await createBooking(
    fake.repo,
    {
      customerId: 'sam',
      staffId,
      serviceId: 'check-up',
      startsAt: at(time),
      idempotencyKey: crypto.randomUUID(),
    },
    NOW,
  );
  if (!result.ok) throw new Error(result.reason);
  return result.bookingId;
}

beforeEach(() => {
  fake = createFakeBookingRepo();
});

describe('moveBooking', () => {
  test('moves to a free time and recalculates the end', async () => {
    const id = await book('hughes', '09:00');

    expect(
      await moveBooking(
        fake.repo,
        { bookingId: id, staffId: 'hughes', startsAt: at('11:00') },
        NOW,
      ),
    ).toEqual({ ok: true, bookingId: id });
    expect(fake.bookings[0]).toMatchObject({ startsAt: at('11:00'), endsAt: at('11:30') });
  });

  test('can move into its own time range, e.g. 15 minutes later', async () => {
    const id = await book('hughes', '09:00');

    const result = await moveBooking(
      fake.repo,
      { bookingId: id, staffId: 'hughes', startsAt: at('09:15') },
      NOW,
    );
    expect(result.ok).toBe(true);
  });

  test('moves to another staff member', async () => {
    const id = await book('hughes', '09:00');

    await moveBooking(fake.repo, { bookingId: id, staffId: 'patel', startsAt: at('09:00') }, NOW);
    expect(fake.bookings[0]?.staffId).toBe('patel');
  });

  test('refuses to move onto another booking', async () => {
    const id = await book('hughes', '09:00');
    await book('hughes', '10:00');

    const result = await moveBooking(
      fake.repo,
      { bookingId: id, staffId: 'hughes', startsAt: at('10:00') },
      NOW,
    );
    expect(result).toEqual({ ok: false, reason: 'clash' });
    expect(fake.bookings[0]?.startsAt).toEqual(at('09:00'));
  });

  test('refuses to move a cancelled booking or one that does not exist', async () => {
    const id = await book('hughes', '09:00');
    await cancelBooking(fake.repo, id);

    const moveTo = { staffId: 'hughes', startsAt: at('11:00') };
    expect(await moveBooking(fake.repo, { bookingId: id, ...moveTo }, NOW)).toEqual({
      ok: false,
      reason: 'not_changeable',
    });
    expect(await moveBooking(fake.repo, { bookingId: 'missing', ...moveTo }, NOW)).toEqual({
      ok: false,
      reason: 'not_found',
    });
  });
});

describe('cancelBooking', () => {
  test('cancels, frees the slot, and is safe to repeat', async () => {
    const id = await book('hughes', '09:00');

    expect(await cancelBooking(fake.repo, id)).toEqual({ ok: true, bookingId: id });
    expect(await cancelBooking(fake.repo, id)).toEqual({ ok: true, bookingId: id });
    await book('hughes', '09:00');
    expect(fake.bookings.map((b) => b.status)).toEqual(['cancelled', 'confirmed']);
  });

  test('keeps finished appointments on the record', async () => {
    const id = await book('hughes', '09:00');
    await fake.repo.setStatus(id, 'completed');

    expect(await cancelBooking(fake.repo, id)).toEqual({ ok: false, reason: 'not_changeable' });
  });

  test('reports a booking that does not exist', async () => {
    expect(await cancelBooking(fake.repo, 'missing')).toEqual({ ok: false, reason: 'not_found' });
  });
});
