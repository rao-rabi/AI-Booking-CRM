export const PG_EXCLUSION_VIOLATION = '23P01';
export const PG_UNIQUE_VIOLATION = '23505';

/** Drizzle wraps Postgres errors; the SQLSTATE code is on the cause. */
export function hasPgCode(error: unknown, code: string): boolean {
  const cause = (error as { cause?: { code?: unknown } } | null)?.cause;
  return cause?.code === code;
}
