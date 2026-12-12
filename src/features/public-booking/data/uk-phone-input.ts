/**
 * A UK number as typed ("07700 900123", "+44 7700 900123", "0044…") in E.164 form, or
 * null when it is not a plausible UK number.
 */
export function toUkE164(input: string): string | null {
  const digits = input.replace(/[\s().-]/g, '');
  const national = digits.match(/^(?:\+44|0044|0)([1-37-8]\d{8,9})$/)?.[1];
  return national && national.length >= 9 ? `+44${national}` : null;
}
