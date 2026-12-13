import { hasPgCode, PG_UNIQUE_VIOLATION } from '@/shared/lib/db/errors';
import type { Member } from '@/shared/lib/security/membership';
import { can } from '@/shared/lib/security/permissions';

export type UpdateResult = 'saved' | 'not_owner' | 'not_found' | 'address_taken';

/**
 * Practice details and hours are the owner's to change; the database enforces it too.
 * The only unique field is the booking address, so a clash means another practice has it.
 */
export async function updatePractice(
  member: Member,
  save: () => Promise<boolean>,
): Promise<UpdateResult> {
  if (!can(member.role, 'practice.manage')) return 'not_owner';
  try {
    return (await save()) ? 'saved' : 'not_found';
  } catch (error) {
    if (hasPgCode(error, PG_UNIQUE_VIOLATION)) return 'address_taken';
    throw error;
  }
}
