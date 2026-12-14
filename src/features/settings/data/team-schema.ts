import { z } from 'zod';

import { MEMBER_ROLES } from '@/shared/lib/security/permissions';

/** Owners are made by promotion inside Adnexium Dental CRM, never by a link that could be forwarded. */
export const INVITE_ROLES = ['clinician', 'nurse', 'receptionist'] as const;

export const inviteSchema = z.object({
  email: z
    .email({ message: 'Enter a valid email address.' })
    .max(254)
    .transform((value) => value.toLowerCase()),
  role: z.enum(INVITE_ROLES, { message: 'Choose a role.' }),
});

export const roleChangeSchema = z.object({
  memberId: z.uuid(),
  role: z.enum(MEMBER_ROLES),
});

export const memberIdSchema = z.uuid();
