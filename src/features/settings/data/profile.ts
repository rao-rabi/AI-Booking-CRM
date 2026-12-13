import { z } from 'zod';

import { newPasswordSchema } from '@/features/auth';

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Enter the name colleagues know you by.')
    .max(80, 'Keep your name under 80 characters.'),
  jobTitle: z
    .string()
    .trim()
    .max(80, 'Keep your job title under 80 characters.')
    .transform((value) => value || null),
});

export type Profile = z.infer<typeof profileSchema>;

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.').max(200),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().max(200),
  })
  .refine((p) => p.newPassword === p.confirmPassword, {
    message: 'The two new passwords don’t match.',
    path: ['confirmPassword'],
  })
  .refine((p) => p.newPassword !== p.currentPassword, {
    message: 'Choose a new password that is different from your current one.',
    path: ['newPassword'],
  });
