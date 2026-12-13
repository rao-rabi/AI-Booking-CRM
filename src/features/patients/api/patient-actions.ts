'use server';

import { addChartEntry, addTreatment } from '../data/chart-repo';
import { addAllergy, removeAllergy, saveProfile } from '../data/medical-repo';
import { saveDetails } from '../data/patient-repo';
import {
  allergySchema,
  chartEntrySchema,
  detailsSchema,
  profileSchema,
  removeAllergySchema,
  treatmentSchema,
} from '../data/patient-schemas';
import { runPatientAction } from './run-patient-action';

const CLINICAL = 'clinical.write';

export async function saveDetailsAction(raw: unknown) {
  return runPatientAction(detailsSchema, raw, ({ tx, workspaceId, input }) => {
    const { patientId, ...change } = input;
    return saveDetails(tx, workspaceId, patientId, change);
  });
}

export async function saveMedicalHistoryAction(raw: unknown) {
  return runPatientAction(
    profileSchema,
    raw,
    ({ tx, workspaceId, input }) => {
      const { patientId, ...fields } = input;
      return saveProfile(tx, workspaceId, patientId, fields);
    },
    CLINICAL,
  );
}

export async function addAllergyAction(raw: unknown) {
  return runPatientAction(
    allergySchema,
    raw,
    ({ tx, workspaceId, input }) => {
      const { patientId, ...allergy } = input;
      return addAllergy(tx, workspaceId, patientId, allergy);
    },
    CLINICAL,
  );
}

export async function removeAllergyAction(raw: unknown) {
  return runPatientAction(
    removeAllergySchema,
    raw,
    ({ tx, workspaceId, input }) =>
      removeAllergy(tx, workspaceId, input.patientId, input.allergyId),
    CLINICAL,
  );
}

export async function addChartEntryAction(raw: unknown) {
  return runPatientAction(
    chartEntrySchema,
    raw,
    ({ tx, workspaceId, input }) => {
      const { patientId, ...entry } = input;
      return addChartEntry(tx, workspaceId, patientId, entry);
    },
    CLINICAL,
  );
}

export async function addTreatmentAction(raw: unknown) {
  return runPatientAction(
    treatmentSchema,
    raw,
    ({ tx, workspaceId, input }) => {
      const { patientId, ...treatment } = input;
      return addTreatment(tx, workspaceId, patientId, treatment);
    },
    CLINICAL,
  );
}
