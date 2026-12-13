import { describe, expect, it, vi } from 'vitest';

import { openPatientRecord } from './open-patient-record';

const details = {
  id: 'p1',
  name: 'Sarah Mitchell',
  phone: null,
  email: null,
  patientType: 'nhs' as const,
  dateOfBirth: null,
  nhsNumber: null,
  recallMonths: null,
  archivedAt: null,
  lastTreatedAt: null,
  createdAt: new Date(),
};

describe('openPatientRecord', () => {
  it('logs the view before reading the medical record', async () => {
    const calls: string[] = [];
    const record = await openPatientRecord({
      loadDetails: async () => details,
      logView: async () => void calls.push('log'),
      loadMedical: async () => (calls.push('read'), { allergies: [] }),
    });

    expect(calls).toEqual(['log', 'read']);
    expect(record).toEqual({ details, medical: { allergies: [] } });
  });

  it('logs and reads nothing when the patient is not in this practice', async () => {
    const logView = vi.fn();
    const loadMedical = vi.fn();

    await expect(
      openPatientRecord({ loadDetails: async () => null, logView, loadMedical }),
    ).resolves.toBeNull();
    expect(logView).not.toHaveBeenCalled();
    expect(loadMedical).not.toHaveBeenCalled();
  });
});
