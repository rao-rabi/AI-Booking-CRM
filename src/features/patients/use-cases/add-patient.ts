import type { NewPatient } from '../data/new-patient-repo';

type Repo = {
  findByContact: (patient: NewPatient) => Promise<{ id: string; name: string } | null>;
  insertPatient: (patient: NewPatient) => Promise<string>;
};

export type AddPatientResult = { id: string; existing: { name: string } | null };

/**
 * Adds a patient, unless one with the same phone or email exists: then that record is used
 * and left unchanged, so a typo can't overwrite someone else's details.
 */
export async function addPatient(repo: Repo, patient: NewPatient): Promise<AddPatientResult> {
  const existing = await repo.findByContact(patient);
  if (existing) return { id: existing.id, existing: { name: existing.name } };
  return { id: await repo.insertPatient(patient), existing: null };
}
