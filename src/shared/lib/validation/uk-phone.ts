/**
 * A UK number as typed ("07700 900123", "+44 7700 900123", "0044…") in E.164 form, or
 * null when it is not a plausible UK number.
 */
export function toUkE164(input: string): string | null {
  const digits = input.replace(/[\s().-]/g, '');
  const national = digits.match(/^(?:\+44|0044|0)([1-37-8]\d{8,9})$/)?.[1];
  return national && national.length >= 9 ? `+44${national}` : null;
}

/** "+447700900123" as UK people write it: "07700 900123". */
export function formatUkPhone(e164: string): string {
  if (!e164.startsWith('+44')) return e164;
  const national = `0${e164.slice(3)}`;
  return national.length === 11 ? `${national.slice(0, 5)} ${national.slice(5)}` : national;
}
