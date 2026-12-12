import { ilike, or, type SQL } from 'drizzle-orm';

import { customers } from './schema';

// ILIKE treats % and _ as wildcards; typed text must match literally.
const literal = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Patients whose name, email or phone digits contain what staff typed. */
export function patientMatches(query: string): SQL | undefined {
  const text = query.trim();
  // Phones are stored as +44…, but UK staff type the national form 07…
  const digits = text.replace(/\D/g, '').replace(/^0/, '44');
  const pattern = `%${literal(text)}%`;
  const matches: SQL[] = [ilike(customers.name, pattern), ilike(customers.email, pattern)];
  if (digits.length >= 3) matches.push(ilike(customers.phone, `%${digits}%`));
  return or(...matches);
}
