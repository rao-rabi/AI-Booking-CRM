'use server';

import { redirect } from 'next/navigation';

import { addPatientForMember } from './add-patient';

/** The Patients page's "Add patient": opens the new record, or says who already has these details. */
export async function addPatientAction(raw: unknown) {
  const result = await addPatientForMember(raw);
  if (result.ok && !result.existing) redirect(`/patients/${result.id}`);
  return result;
}
