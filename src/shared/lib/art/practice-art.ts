/**
 * Artwork for the public booking page and the practice pages. Each entry is null until its
 * file is added under public/images; pages show a designed placeholder of the same shape.
 */
export const HERO_IMAGE: string | null = '/images/book/hero.webp';

/** Demo clinicians' portraits (4:5), by name. A practice's own photos come later. */
export const CLINICIAN_PHOTOS: Record<string, string | null> = {
  'Dr Hughes': '/images/team/hughes.webp',
  'Dr Patel': '/images/team/patel.webp',
  'Hygienist Chloe': '/images/team/chloe.webp',
};

export type TreatmentArt =
  'check-up' | 'hygiene' | 'filling' | 'whitening' | 'emergency' | 'root-canal';

/** 3D treatment icons (square, transparent), by kind. */
export const TREATMENT_ICONS: Record<TreatmentArt, string | null> = {
  'check-up': '/images/treatments/check-up.webp',
  hygiene: '/images/treatments/hygiene.webp',
  filling: '/images/treatments/filling.webp',
  whitening: '/images/treatments/whitening.webp',
  emergency: '/images/treatments/emergency.webp',
  'root-canal': '/images/treatments/root-canal.webp',
};

const KEYWORDS: [RegExp, TreatmentArt][] = [
  [/scale|polish|hygien|clean/i, 'hygiene'],
  [/fill/i, 'filling'],
  [/whit/i, 'whitening'],
  [/emergenc|urgent|pain/i, 'emergency'],
  [/root|canal|endo/i, 'root-canal'],
];

/** Which artwork suits a treatment, read from its name; a check-up when unsure. */
export function treatmentArt(name: string): TreatmentArt {
  return KEYWORDS.find(([pattern]) => pattern.test(name))?.[1] ?? 'check-up';
}
