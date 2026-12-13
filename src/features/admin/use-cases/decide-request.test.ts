import { beforeEach, describe, expect, test, vi } from 'vitest';

import type { AccessRequest } from '../data/requests-repo';
import { approveRequest, rejectRequest, type DecideDeps } from './decide-request';

const waiting: AccessRequest = {
  id: 'req-1',
  userId: 'user-1',
  fullName: 'Amira Khan',
  practiceName: 'Harbour Dental',
  email: 'amira@example.com',
  status: 'pending',
  decisionNote: null,
  createdAt: new Date('2026-12-13T09:00:00Z'),
  decidedAt: null,
};

let deps: { [K in keyof DecideDeps]: ReturnType<typeof vi.fn> & DecideDeps[K] };

beforeEach(() => {
  deps = {
    lockPending: vi.fn(async () => waiting),
    createPractice: vi.fn(async () => 'ws-1'),
    recordApproval: vi.fn(async () => {}),
    recordRejection: vi.fn(async () => {}),
  };
});

describe('approveRequest', () => {
  test('creates the practice with the applicant as owner and records it', async () => {
    expect(await approveRequest(deps, 'req-1')).toEqual({ ok: true, request: waiting });
    expect(deps.createPractice).toHaveBeenCalledWith('Harbour Dental', 'user-1');
    expect(deps.recordApproval).toHaveBeenCalledWith('req-1', 'ws-1');
  });

  test('a request already decided creates no second practice', async () => {
    deps.lockPending.mockResolvedValue(null);
    expect(await approveRequest(deps, 'req-1')).toEqual({ ok: false, reason: 'not_pending' });
    expect(deps.createPractice).not.toHaveBeenCalled();
  });
});

describe('rejectRequest', () => {
  test('keeps the reason and creates no practice', async () => {
    await rejectRequest(deps, 'req-1', 'We only serve UK practices for now.');
    expect(deps.recordRejection).toHaveBeenCalledWith(
      'req-1',
      'We only serve UK practices for now.',
    );
    expect(deps.createPractice).not.toHaveBeenCalled();
  });

  test('cannot reject a request that was approved meanwhile', async () => {
    deps.lockPending.mockResolvedValue(null);
    expect(await rejectRequest(deps, 'req-1', 'Too late')).toEqual({
      ok: false,
      reason: 'not_pending',
    });
    expect(deps.recordRejection).not.toHaveBeenCalled();
  });
});
