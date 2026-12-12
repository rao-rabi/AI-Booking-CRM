export const CONDITIONS = [
  'caries',
  'filled',
  'crown',
  'root_canal',
  'implant',
  'bridge',
  'missing',
  'extract',
] as const;
export type Condition = (typeof CONDITIONS)[number];

export const CONDITION_LABELS: Record<Condition, { label: string; code: string }> = {
  caries: { label: 'Caries', code: 'C' },
  filled: { label: 'Filled', code: 'F' },
  crown: { label: 'Crown', code: 'Cr' },
  root_canal: { label: 'Root canal', code: 'RCT' },
  implant: { label: 'Implant', code: 'Im' },
  bridge: { label: 'Bridge', code: 'Br' },
  missing: { label: 'Missing', code: 'M' },
  extract: { label: 'To extract', code: 'X' },
};

/** What still needs treating, as opposed to work already done or a gap. */
export const needsTreatment = (condition: Condition) =>
  condition === 'caries' || condition === 'extract';

const QUADRANTS = { 1: 'UR', 2: 'UL', 3: 'LL', 4: 'LR' } as const;

/** FDI 16 is Palmer UR6: UK clinicians read Palmer, the database stores FDI. */
export function palmer(fdi: number): string {
  return `${QUADRANTS[Math.floor(fdi / 10) as keyof typeof QUADRANTS]}${fdi % 10}`;
}

export const isAdultTooth = (fdi: number) =>
  Number.isInteger(fdi) &&
  Math.floor(fdi / 10) >= 1 &&
  Math.floor(fdi / 10) <= 4 &&
  fdi % 10 >= 1 &&
  fdi % 10 <= 8;

const run = (quadrant: number, order: 'in' | 'out') =>
  Array.from({ length: 8 }, (_, i) => quadrant * 10 + (order === 'out' ? 8 - i : i + 1));

/**
 * The chart as the clinician faces the patient: the patient's right is on the left.
 * Top row UR8…UR1 | UL1…UL8, bottom row LR8…LR1 | LL1…LL8.
 */
export const CHART_ROWS = [
  [...run(1, 'out'), ...run(2, 'in')],
  [...run(4, 'out'), ...run(3, 'in')],
];

/** The newest finding on each tooth is its current state. Entries arrive newest first. */
export function currentState<T extends { tooth: number }>(entries: T[]): Map<number, T> {
  const state = new Map<number, T>();
  for (const entry of entries) if (!state.has(entry.tooth)) state.set(entry.tooth, entry);
  return state;
}
