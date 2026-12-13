import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings, messages } from '@/shared/lib/db/schema';
import { addMember, at, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { loadHistory } from './history-repo';
import { loadMedicalRecord, logView } from './medical-repo';

describe('patient history', () => {
  test('visits come with the service and clinician; messages only as a short preview', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'History');
      await tx.insert(bookings).values({ ...at(p, '10:00', '10:30'), status: 'completed' });
      await tx.insert(messages).values({
        workspaceId: p.workspaceId,
        customerId: p.customerId,
        direction: 'inbound',
        channel: 'whatsapp',
        body: 'x'.repeat(500),
        status: 'received',
      });

      const history = await loadHistory(tx, p.workspaceId, p.customerId);

      expect(history.visits).toMatchObject([
        { status: 'completed', service: 'Check-up', clinician: 'Dr Test' },
      ]);
      expect(history.messages[0]!.preview).toHaveLength(180);
    });
  });

  test('another practice sees none of it', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Mine');
      const other = await createPractice(tx, 'Theirs');
      await tx.insert(bookings).values({ ...at(p, '10:00', '10:30'), status: 'completed' });
      const outsider = await addMember(tx, other.workspaceId);

      const seen = await withRls(tx, outsider, (rls) =>
        loadHistory(rls, p.workspaceId, p.customerId),
      );

      expect(seen).toEqual({ visits: [], messages: [] });
    });
  });

  test('the access log says what role the person had', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Roles');
      const owner = await addMember(tx, p.workspaceId, 'owner');
      await withRls(tx, owner, (rls) => logView(rls, p.workspaceId, p.customerId, owner));

      const record = await loadMedicalRecord(tx, p.workspaceId, p.customerId);

      expect(record.access).toMatchObject([{ userId: owner, role: 'owner', action: 'view' }]);
    });
  });
});
