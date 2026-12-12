import { beforeEach, describe, expect, test } from 'vitest';

import { createFakeBookingRepo } from '../testing/fake-booking-repo';
import { createBooking, type CreateBookingInput, createPublicBooking } from './create-booking';

// Monday 1 June 2026, in BST: 09:00 local is 08:00Z.
const NOW = new Date('2026-06-01T06:00:00Z');
let fake: ReturnType<typeof createFakeBookingRepo>;

beforeEach(() => {
  fake = createFakeBookingRepo();
});

const input = (overrides: Partial<CreateBookingInput> = {}): CreateBookingInput => ({
  customerId: 'sam',
  staffId: 'hughes',
  serviceId: 'check-up',
  startsAt: new Date('2026-06-01T09:00:00Z'),
  idempotencyKey: crypto.randomUUID(),
  ...overrides,
});

describe('createBooking', () => {
  test('books a free slot as confirmed, ending after the service length', async () => {
    const result = await createBooking(fake.repo, input(), NOW);

    expect(result).toEqual({ ok: true, bookingId: 'booking-1' });
    expect(fake.bookings[0]).toMatchObject({
      status: 'confirmed',
      endsAt: new Date('2026-06-01T09:30:00Z'),
    });
  });

  test('refuses a double booking', async () => {
    await createBooking(fake.repo, input(), NOW);

    const second = await createBooking(fake.repo, input({ customerId: 'alex' }), NOW);
    expect(second).toEqual({ ok: false, reason: 'clash' });
    expect(fake.bookings).toHaveLength(1);
  });

  test('returns the first result when a request is repeated', async () => {
    const request = input();
    const first = await createBooking(fake.repo, request, NOW);

    expect(await createBooking(fake.repo, request, NOW)).toEqual(first);
    expect(fake.bookings).toHaveLength(1);
  });

  test.each([
    ['in_past', input({ startsAt: new Date('2026-06-01T05:00:00Z') })],
    ['outside_hours', input({ startsAt: new Date('2026-06-01T15:45:00Z') })],
    ['not_found', input({ serviceId: 'unknown' })],
    ['not_found', input({ staffId: 'unknown' })],
  ])('reports %s', async (reason, request) => {
    expect(await createBooking(fake.repo, request, NOW)).toEqual({ ok: false, reason });
    expect(fake.bookings).toHaveLength(0);
  });

  test('keeps clear of an earlier booking’s clean-up buffer', async () => {
    await createBooking(fake.repo, input({ serviceId: 'hygiene' }), NOW); // 09:00-09:45 + 15 min

    const tooSoon = input({ startsAt: new Date('2026-06-01T09:45:00Z') });
    expect(await createBooking(fake.repo, tooSoon, NOW)).toEqual({ ok: false, reason: 'clash' });
  });

  test('turns a database clash into a friendly result', async () => {
    fake.repo.loadSchedule = async () => ({
      service: { durationMin: 30, bufferMin: 0 },
      schedule: {
        timeZone: 'Europe/London',
        openingHours: { mon: [{ opens: '09:00', closes: '17:00' }] },
        staff: [{ id: 'hughes', workingHours: { mon: [{ opens: '09:00', closes: '17:00' }] } }],
        bookings: [], // stale view: another request booked the slot after we looked
      },
    });
    await fake.repo.insertBooking({
      ...input(),
      endsAt: new Date('2026-06-01T09:30:00Z'),
      status: 'confirmed',
    });

    expect(await createBooking(fake.repo, input(), NOW)).toEqual({ ok: false, reason: 'clash' });
  });
});

describe('createPublicBooking', () => {
  test('holds the slot as pending with the token hash, and still refuses a clash', async () => {
    const pending = await createPublicBooking(
      fake.repo,
      { ...input(), confirmTokenHash: 'hash' },
      NOW,
    );

    expect(pending.ok).toBe(true);
    expect(fake.bookings[0]).toMatchObject({ status: 'pending', confirmTokenHash: 'hash' });
    expect(
      await createPublicBooking(fake.repo, { ...input(), confirmTokenHash: 'other' }, NOW),
    ).toEqual({
      ok: false,
      reason: 'clash',
    });
  });
});
