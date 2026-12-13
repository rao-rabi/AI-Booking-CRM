import { RECALL_MONTHS } from './patient-filters';

/** Intervals a clinician can pick, within NICE's 3 to 24 months for adults. */
export const RECALL_CHOICES = [3, 6, 9, 12, 18, 24] as const;

export function recallLabel(months: number | null): string {
  if (months === null) return `Default (${RECALL_MONTHS} months)`;
  return `Every ${months} months`;
}
