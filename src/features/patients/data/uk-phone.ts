/** "07700 900101": stored E.164 UK numbers shown the way UK staff read them. */
export function formatUkPhone(e164: string): string {
  if (!e164.startsWith('+44')) return e164;
  const national = `0${e164.slice(3)}`;
  return national.length === 11 ? `${national.slice(0, 5)} ${national.slice(5)}` : national;
}
