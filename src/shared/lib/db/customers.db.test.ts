import { describe, expect, test } from 'vitest';

import { customers, services, workspaces } from './schema';
import { createPractice } from './testing/fixtures';
import { errorCode, inRollback, type Tx } from './testing/test-db';

const DUPLICATE = '23505';

const addCustomer =
  (workspaceId: string, contact: { phone?: string; email?: string }) => (tx: Tx) =>
    tx.insert(customers).values({ workspaceId, name: 'Alex Test', ...contact });

describe('customers table', () => {
  test('rejects a phone number already used in the workspace', () =>
    inRollback(async (tx) => {
      const { workspaceId } = await createPractice(tx);

      expect(await errorCode(tx, addCustomer(workspaceId, { phone: '+447700900001' }))).toBe(
        DUPLICATE,
      );
    }));

  test('rejects the same email in a different case', () =>
    inRollback(async (tx) => {
      const { workspaceId } = await createPractice(tx);

      expect(await errorCode(tx, addCustomer(workspaceId, { email: 'SAM@example.com' }))).toBe(
        DUPLICATE,
      );
    }));

  test('allows the same phone and email in another workspace', () =>
    inRollback(async (tx) => {
      await createPractice(tx);
      const [other] = await tx
        .insert(workspaces)
        .values({ name: 'Other', openingHours: {} })
        .returning();
      const contact = { phone: '+447700900001', email: 'sam@example.com' };

      expect(await errorCode(tx, addCustomer(other!.id, contact))).toBe('none');
    }));

  test('allows several customers without a phone or email', () =>
    inRollback(async (tx) => {
      const { workspaceId } = await createPractice(tx);

      expect(await errorCode(tx, addCustomer(workspaceId, {}))).toBe('none');
      expect(await errorCode(tx, addCustomer(workspaceId, {}))).toBe('none');
    }));
});

describe('services table', () => {
  test('rejects a negative price', () =>
    inRollback(async (tx) => {
      const { workspaceId } = await createPractice(tx);
      const service = { workspaceId, name: 'Free?', durationMin: 30, pricePence: -1 };

      expect(await errorCode(tx, (t) => t.insert(services).values(service))).toBe('23514');
    }));
});
