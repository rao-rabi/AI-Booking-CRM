import { beforeEach, describe, expect, test, vi } from 'vitest';

const getClaims = vi.fn();
const findMembership = vi.fn();
const redirect = vi.fn((path: string) => {
  throw new Error(`redirect:${path}`);
});

vi.mock('next/navigation', () => ({ redirect }));
vi.mock('../supabase/server', () => ({
  createSupabaseServerClient: async () => ({ auth: { getClaims } }),
}));
vi.mock('./membership', () => ({ findMembership }));

const { requireMember } = await import('./require-member');
const member = { userId: 'user-1', workspaceId: 'ws-1', role: 'owner' };

beforeEach(() => vi.clearAllMocks());

describe('requireMember', () => {
  test('returns the membership of a verified user', async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: 'user-1', email: 'owner@example.com' } },
    });
    findMembership.mockResolvedValue(member);

    await expect(requireMember()).resolves.toEqual({ ...member, email: 'owner@example.com' });
  });

  test('sends a visitor without a valid session to sign in', async () => {
    getClaims.mockResolvedValue({ data: null });

    await expect(requireMember()).rejects.toThrow('redirect:/sign-in');
    expect(findMembership).not.toHaveBeenCalled();
  });

  test('turns away a user who belongs to no workspace', async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: 'user-2' } } });
    findMembership.mockResolvedValue(null);

    await expect(requireMember()).rejects.toThrow('redirect:/sign-in?error=no-workspace');
  });
});
