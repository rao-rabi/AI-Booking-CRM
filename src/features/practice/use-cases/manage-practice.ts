import { can } from '@/shared/lib/security/permissions';
import type { Member } from '@/shared/lib/security/membership';

export type ManageResult = 'saved' | 'not_owner' | 'not_found';

/**
 * The team, treatments and NHS charges are the practice owner's to change. The database
 * enforces this too; checking first gives staff a clear answer.
 */
export async function managePractice(
  member: Member,
  change: () => Promise<boolean>,
): Promise<ManageResult> {
  if (!can(member.role, 'practice.manage')) return 'not_owner';
  return (await change()) ? 'saved' : 'not_found';
}

/** The next clinician colour: the first unused one, else the least used, so colours stay distinct. */
export function nextColour(palette: readonly string[], inUse: string[]): string {
  const uses = (colour: string) => inUse.filter((c) => c === colour).length;
  return [...palette].sort((a, b) => uses(a) - uses(b))[0] ?? palette[0]!;
}
