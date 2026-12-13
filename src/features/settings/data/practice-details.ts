import { z } from 'zod';

import { toUkE164 } from '@/shared/lib/validation/uk-phone';

const UK_POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?) ?(\d[A-Z]{2})$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((value) => value || null);

/** "sw1a1aa" → "SW1A 1AA"; null when it isn't a UK postcode. */
export function normalisePostcode(input: string): string | null {
  const match = UK_POSTCODE.exec(input.trim().toUpperCase().replace(/\s+/g, ' '));
  return match ? `${match[1]} ${match[2]}` : null;
}

/** "riversidedental.co.uk" → "https://riversidedental.co.uk"; null unless it's a web address. */
export function normaliseWebsite(input: string): string | null {
  const withScheme = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  const parsed = z.url({ protocol: /^https?$/ }).safeParse(withScheme);
  return parsed.success && new URL(withScheme).hostname.includes('.') ? withScheme : null;
}

export const practiceDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter the practice name.')
    .max(80, 'Keep the name under 80 characters.'),
  addressLine1: optional(100),
  addressLine2: optional(100),
  town: optional(60),
  postcode: optional(10)
    .refine(
      (v) => v === null || normalisePostcode(v) !== null,
      'Enter a UK postcode, such as SW1A 1AA.',
    )
    .transform((v) => v && normalisePostcode(v)),
  phone: optional(20)
    .refine(
      (v) => v === null || toUkE164(v) !== null,
      'Enter a UK phone number, such as 020 7946 0000.',
    )
    .transform((v) => v && toUkE164(v)),
  email: optional(120).refine(
    (v) => v === null || z.email().safeParse(v).success,
    'Enter an email address, such as hello@yourpractice.co.uk.',
  ),
  website: optional(200)
    .refine(
      (v) => v === null || normaliseWebsite(v) !== null,
      'Enter a web address, such as yourpractice.co.uk.',
    )
    .transform((v) => v && normaliseWebsite(v)),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'The booking address needs at least 3 characters.')
    .max(40, 'Keep the booking address under 40 characters.')
    .regex(SLUG, 'Use lower-case letters, numbers and single hyphens, such as riverside-dental.'),
  bookingEnabled: z.preprocess((v) => v === 'on' || v === true, z.boolean()),
});

export type PracticeDetails = z.infer<typeof practiceDetailsSchema>;
