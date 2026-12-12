import { z } from 'zod';

export const signInSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
  next: z.string().max(200).optional(),
});

/** The email is sent back so the form keeps it after React resets the fields. */
export type SignInState = { error: string | null; email: string };
