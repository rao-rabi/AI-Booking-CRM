'use server';

import { addAllergy, removeAllergy, saveProfile } from '../data/medical-repo';
import { saveDetails } from '../data/patient-repo';
import {
  allergySchema,
  detailsSchema,
  profileSchema,
  removeAllergySchema,
} from '../data/patient-schemas';
import { runPatientAction } from './run-patient-action';

export async function saveDetailsAction(raw: unknown) {
  return runPatientAction(detailsSchema, raw, ({ tx, workspaceId, input }) => {
    const { patientId, ...change } = input;
    return saveDetails(tx, workspaceId, patientId, change);
  });
}

export async function saveMedicalHistoryAction(raw: unknown) {
  return runPatientAction(profileSchema, raw, ({ tx, workspaceId, input }) => {
    const { patientId, ...fields } = input;
    return saveProfile(tx, workspaceId, patientId, fields);
  });
}

export async function addAllergyAction(raw: unknown) {
  return runPatientAction(allergySchema, raw, ({ tx, workspaceId, input }) => {
    const { patientId, ...allergy } = input;
    return addAllergy(tx, workspaceId, patientId, allergy);
  });
}

export async function removeAllergyAction(raw: unknown) {
  return runPatientAction(removeAllergySchema, raw, ({ tx, workspaceId, input }) =>
    removeAllergy(tx, workspaceId, input.patientId, input.allergyId),
  );
}
