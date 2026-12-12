/** "45", "45.5" or "£45.50" to integer pence; null for anything else. */
export function parsePounds(input: string): number | null {
  const match = /^£?\s*(\d{1,5})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

/** Pence to "45.50" for an input field. */
export const poundsField = (pence: number) => (pence / 100).toFixed(2);
