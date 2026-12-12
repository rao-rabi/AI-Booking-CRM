import { describe, expect, test } from 'vitest';

import { bookings } from './schema';
import { at, createPractice } from './testing/fixtures';
import { errorCode, inRollback, type Tx } from './testing/test-db';

const OVERLAP = '23P01';
const insert = (values: typeof bookings.$inferInsert) => (tx: Tx) =>
  tx.insert(bookings).values(values);

describe('bookings table', () => {
  test('rejects an overlapping booking for the same staff member', () =>
    inRollback(async (tx) => {
      const practice = await createPractice(tx);
      await tx.insert(bookings).values(at(practice, '10:00', '10:30'));

      expect(await errorCode(tx, insert(at(practice, '10:15', '10:45')))).toBe(OVERLAP);
    }));

  test('allows back-to-back bookings', () =>
    inRollback(async (tx) => {
      const practice = await createPractice(tx);
      await tx.insert(bookings).values(at(practice, '10:00', '10:30'));

      expect(await errorCode(tx, insert(at(practice, '10:30', '11:00')))).toBe('none');
    }));

  test('allows the same time for another staff member', () =>
    inRollback(async (tx) => {
      const practice = await createPractice(tx);
      const other = await createPractice(tx, 'Other practice');
      await tx.insert(bookings).values(at(practice, '10:00', '10:30'));

      expect(await errorCode(tx, insert(at(other, '10:00', '10:30')))).toBe('none');
    }));

  test('frees the slot when a booking is cancelled', () =>
    inRollback(async (tx) => {
      const practice = await createPractice(tx);
      await tx.insert(bookings).values({ ...at(practice, '10:00', '10:30'), status: 'cancelled' });

      expect(await errorCode(tx, insert(at(practice, '10:00', '10:30')))).toBe('none');
    }));

  test('rejects a booking that ends before it starts', () =>
    inRollback(async (tx) => {
      const practice = await createPractice(tx);

      expect(await errorCode(tx, insert(at(practice, '11:00', '10:00')))).toBe('23514');
    }));

  test('rejects a customer from another workspace', () =>
    inRollback(async (tx) => {
      const practice = await createPractice(tx);
      const other = await createPractice(tx, 'Other practice');
      const booking = { ...at(practice, '10:00', '10:30'), customerId: other.customerId };

      expect(await errorCode(tx, insert(booking))).toBe('23503');
    }));
});
