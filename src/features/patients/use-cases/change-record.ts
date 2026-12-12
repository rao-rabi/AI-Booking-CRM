/**
 * Every change to a patient's record checks the patient belongs to this practice first,
 * so a stale or forged id gets a clear answer instead of a database error.
 */
export async function changeRecord(
  patientExists: () => Promise<boolean>,
  change: () => Promise<boolean | void>,
): Promise<'saved' | 'not_found'> {
  if (!(await patientExists())) return 'not_found';
  return (await change()) === false ? 'not_found' : 'saved';
}
