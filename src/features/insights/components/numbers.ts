const pounds = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
});

/** Whole pounds from integer pence: £12,450. */
export const formatPounds = (pence: number) => pounds.format(pence / 100);

/**
 * Change against the previous period, as the tile shows it. Percentages compare in
 * percentage points; nothing before means there is nothing to compare with.
 */
export function describeChange(value: number, previous: number, unit: 'count' | 'points') {
  if (unit === 'points') {
    const diff = value - previous;
    return { diff, label: `${diff > 0 ? '+' : ''}${diff} pts` };
  }
  if (previous === 0) return { diff: value, label: value === 0 ? 'No change' : 'New' };
  const percent = Math.round(((value - previous) / previous) * 100);
  return { diff: percent, label: `${percent > 0 ? '+' : ''}${percent}%` };
}
