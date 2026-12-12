import { z } from 'zod';

import { ACCENTS, type Accent } from '@/shared/lib/db/schema';

const THEMES = ['light', 'dark', 'system'] as const;
const DENSITIES = ['comfortable', 'compact'] as const;
export type Theme = (typeof THEMES)[number];
export type Density = (typeof DENSITIES)[number];
export type { Accent };

/** Light or dark and spacing belong to each person, so they live in their browser. */
export const THEME_COOKIE = 'dentora-theme';
export const DENSITY_COOKIE = 'dentora-density';

export const preferencesSchema = z.object({
  theme: z.enum(THEMES),
  density: z.enum(DENSITIES),
});
export const accentSchema = z.object({ accent: z.enum(ACCENTS) });

export type Appearance = { theme: Theme; density: Density; accent: Accent };

/** Cookie values are untrusted: anything unexpected falls back to the default. */
export function parsePreferences(theme: unknown, density: unknown) {
  return {
    theme: z.enum(THEMES).catch('light').parse(theme),
    density: z.enum(DENSITIES).catch('comfortable').parse(density),
  };
}
