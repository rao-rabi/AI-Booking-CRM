import type { PatientDetails } from '../data/patient-repo';

type Deps<R> = {
  loadDetails: () => Promise<PatientDetails | null>;
  loadMedical: () => Promise<R>;
  logView: () => Promise<void>;
};

/**
 * Opens a patient's record. Health data is special-category data, so the view is
 * logged before anything medical is read; a patient who isn't found logs nothing.
 */
export async function openPatientRecord<R>(deps: Deps<R>) {
  const details = await deps.loadDetails();
  if (!details) return null;
  await deps.logView();
  return { details, medical: await deps.loadMedical() };
}
