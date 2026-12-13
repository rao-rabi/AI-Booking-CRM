import type { AccessRequest } from '../data/requests-repo';

export type DecideDeps = {
  lockPending: (id: string) => Promise<AccessRequest | null>;
  createPractice: (name: string, ownerId: string) => Promise<string>;
  recordApproval: (id: string, workspaceId: string) => Promise<void>;
  recordRejection: (id: string, note: string) => Promise<void>;
};

export type Decided = { ok: true; request: AccessRequest } | { ok: false; reason: 'not_pending' };

/**
 * Approving creates the practice with the applicant as owner. Only a request that is
 * still waiting can be decided, so a double click or a second admin changes nothing.
 */
export async function approveRequest(deps: DecideDeps, id: string): Promise<Decided> {
  const request = await deps.lockPending(id);
  if (!request) return { ok: false, reason: 'not_pending' };
  const workspaceId = await deps.createPractice(request.practiceName, request.userId);
  await deps.recordApproval(id, workspaceId);
  return { ok: true, request };
}

/** Turning a request down keeps the reason, which the applicant sees on their waiting page. */
export async function rejectRequest(deps: DecideDeps, id: string, note: string): Promise<Decided> {
  const request = await deps.lockPending(id);
  if (!request) return { ok: false, reason: 'not_pending' };
  await deps.recordRejection(id, note);
  return { ok: true, request };
}
