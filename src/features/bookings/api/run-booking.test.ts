import { beforeEach, describe, expect, test, vi } from 'vitest';
import { z } from 'zod';

import { INVALID_INPUT, runBookingAction } from './run-booking';

const revalidatePath = vi.hoisted(() => vi.fn());
const withRls = vi.hoisted(() => vi.fn());

vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('@/shared/lib/db/db', () => ({ getDb: () => ({}) }));
vi.mock('@/shared/lib/db/rls', () => ({ withRls }));
vi.mock('@/shared/lib/security/require-member', () => ({
  requireMember: async () => ({ userId: 'user-1', workspaceId: 'ws-1', role: 'staff', email: '' }),
}));
vi.mock('@/shared/lib/workspace/summary', () => ({
  getWorkspaceSummary: async () => ({ name: 'Practice', timeZone: 'Europe/London' }),
}));
vi.mock('../data/drizzle-booking-repo', () => ({ createBookingRepo: () => ({}) }));

const schema = z.object({ bookingId: z.uuid() });
const VALID = { bookingId: '9f1c0a52-3c1e-4b5e-9d4a-2f6f0c7d8e91' };

beforeEach(() => {
  vi.clearAllMocks();
  withRls.mockImplementation((_db, _user, run) => run({}));
});

describe('runBookingAction', () => {
  test('runs the use case and refreshes the schedule on success', async () => {
    const run = vi.fn(async () => ({ ok: true as const, bookingId: VALID.bookingId }));

    expect(await runBookingAction(schema, VALID, run)).toEqual({ ok: true });
    expect(run).toHaveBeenCalledWith(
      expect.objectContaining({ input: VALID, timeZone: 'Europe/London' }),
    );
    expect(withRls).toHaveBeenCalledWith({}, 'user-1', expect.any(Function));
    expect(revalidatePath).toHaveBeenCalledWith('/schedule');
  });

  test('rejects bad input before touching the database', async () => {
    const run = vi.fn();

    expect(await runBookingAction(schema, { bookingId: "1' or 1=1" }, run)).toEqual({
      ok: false,
      message: INVALID_INPUT,
    });
    expect(withRls).not.toHaveBeenCalled();
  });

  test('turns a double booking into a friendly sentence', async () => {
    const run = async () => ({ ok: false as const, reason: 'clash' as const });

    const result = await runBookingAction(schema, VALID, run);

    expect(result).toEqual({ ok: false, message: expect.stringContaining('overlaps') });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
