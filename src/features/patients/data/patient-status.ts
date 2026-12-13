import type { PatientRow } from './patient-repo';

export type PatientStatus = 'booked' | 'missed' | 'recall' | 'new' | 'current';

/** The one thing the front desk most needs to know about a patient right now. */
export function patientStatus(
  patient: Pick<PatientRow, 'nextVisit' | 'lastVisit' | 'missed' | 'dueRecall'>,
): PatientStatus {
  if (patient.nextVisit) return 'booked';
  if (patient.missed) return 'missed';
  if (patient.dueRecall) return 'recall';
  return patient.lastVisit ? 'current' : 'new';
}
