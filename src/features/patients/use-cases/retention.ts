const KEEP_YEARS = 11;
const CHILD_UNTIL_AGE = 25;

const addYears = (isoDate: string, years: number) =>
  `${Number(isoDate.slice(0, 4)) + years}${isoDate.slice(4)}`;

/**
 * The earliest date a dental record may be destroyed under the NHS England Records
 * Management Code: 11 years after the last treatment, or for someone treated as a child,
 * until their 25th birthday if that is later. Dates are ISO (yyyy-mm-dd).
 */
export function retainUntil(lastTreated: string, dateOfBirth: string | null): string {
  const afterTreatment = addYears(lastTreated, KEEP_YEARS);
  if (!dateOfBirth) return afterTreatment;
  const twentyFifth = addYears(dateOfBirth, CHILD_UNTIL_AGE);
  return twentyFifth > afterTreatment ? twentyFifth : afterTreatment;
}
