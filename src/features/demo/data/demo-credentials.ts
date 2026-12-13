import { z } from 'zod';

const credentialsSchema = z.object({
  DEMO_EMAIL: z.email(),
  DEMO_PASSWORD: z.string().min(12),
});

/** The sandbox account, from the server's environment only. Null when no demo is set up. */
export function demoCredentials(): { email: string; password: string } | null {
  const parsed = credentialsSchema.safeParse(process.env);
  return parsed.success
    ? { email: parsed.data.DEMO_EMAIL, password: parsed.data.DEMO_PASSWORD }
    : null;
}
