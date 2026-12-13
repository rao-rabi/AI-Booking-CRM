const MAX = 40;

/** "St. Anne's Dental & Implant Clinic" -> "st-annes-dental-implant-clinic". */
export function slugFor(practiceName: string): string {
  const slug = practiceName
    .normalize('NFKD')
    .replace(/[̀-ͯ']/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    // Room for a "-12" suffix without passing the 40-character limit.
    .slice(0, MAX - 4)
    .replace(/-+$/, '');
  return slug.length >= 3 ? slug : `practice-${slug}`.replace(/-+$/, '');
}

/** The base address, or the first "-2", "-3"... that no other practice has. */
export function firstFreeSlug(base: string, taken: readonly string[]): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}
