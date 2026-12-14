import type { memberRole } from '../db/schema';

// Spelled out so client components can use it without bundling the database schema.
export const MEMBER_ROLES = [
  'owner',
  'clinician',
  'nurse',
  'receptionist',
] as const satisfies readonly (typeof memberRole.enumValues)[number][];
export type MemberRole = (typeof MEMBER_ROLES)[number];

export type Permission = 'clinical.read' | 'clinical.write' | 'practice.manage';

// Mirrors has_clinical_access() in the database, which enforces the same rule underneath.
const GRANTS: Record<MemberRole, readonly Permission[]> = {
  owner: ['clinical.read', 'clinical.write', 'practice.manage'],
  clinician: ['clinical.read', 'clinical.write'],
  nurse: ['clinical.read', 'clinical.write'],
  receptionist: [],
};

/** Whether someone in this role may do this. */
export function can(role: MemberRole, permission: Permission): boolean {
  return GRANTS[role].includes(permission);
}

export const ROLE_LABELS: Record<MemberRole, string> = {
  owner: 'Practice owner',
  clinician: 'Clinician',
  nurse: 'Dental nurse',
  receptionist: 'Receptionist',
};
