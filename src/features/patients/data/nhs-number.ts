/**
 * NHS numbers are 10 digits; the last is a modulus 11 check digit. Spaces are allowed
 * on entry ("943 476 5919") and removed before storing.
 */
export function normaliseNhsNumber(input: string): string | null {
  const digits = input.replace(/\s/g, '');
  if (!/^\d{10}$/.test(digits)) return null;
  const sum = [...digits.slice(0, 9)].reduce((total, d, i) => total + Number(d) * (10 - i), 0);
  const check = 11 - (sum % 11);
  if (check === 10) return null;
  return (check === 11 ? 0 : check) === Number(digits[9]) ? digits : null;
}

/** "943 476 5919", the way it is printed on NHS letters. */
export const formatNhsNumber = (digits: string) =>
  `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
