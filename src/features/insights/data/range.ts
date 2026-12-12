import { z } from 'zod';

export const RANGES = [7, 30, 90] as const;
export type RangeDays = (typeof RANGES)[number];

const rangeSchema = z.coerce
  .number()
  .refine((value): value is RangeDays => (RANGES as readonly number[]).includes(value));

/** The URL's `range`, or 30 days when it is missing or not one we offer. */
export function parseRange(raw: unknown): RangeDays {
  const parsed = rangeSchema.safeParse(raw);
  return parsed.success ? (parsed.data as RangeDays) : 30;
}
