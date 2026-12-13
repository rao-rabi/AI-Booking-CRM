import { z } from 'zod';

const name = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(2, { message: `Enter your ${label}.` })
    .max(max, { message: `Keep your ${label} under ${max} characters.` });

// 72 is where the password hash stops reading, so longer would give a false sense of strength.
export const newPasswordSchema = z
  .string()
  .min(12, { message: 'Use at least 12 characters for your password.' })
  .max(72, { message: 'Keep your password under 72 characters.' });

export const signUpSchema = z.object({
  fullName: name('full name', 80),
  practiceName: name('practice name', 100),
  email: z
    .email({ message: 'Enter a valid email address.' })
    .max(254)
    .transform((value) => value.toLowerCase()),
  password: newPasswordSchema,
  // A field people never see. Bots fill it in.
  website: z.string().max(200),
  turnstileToken: z.string().max(2048),
});

type SignUpForm = z.infer<typeof signUpSchema>;

export type SignUpState = {
  error?: string;
  /** What was typed, so a mistake doesn't wipe the form. Never the password. */
  values?: Partial<Pick<SignUpForm, 'fullName' | 'practiceName' | 'email'>>;
  sent?: boolean;
};
