import { describe, expect, test } from 'vitest';

import { patientStatus } from './patient-status';

const seen = new Date('2026-11-02T09:00:00Z');
const patient = {
  nextVisit: null,
  lastVisit: seen,
  missed: false,
  dueRecall: false,
  archived: false,
};

describe('patientStatus', () => {
  test('an archived patient shows as archived, whatever else is true', () => {
    expect(patientStatus({ ...patient, archived: true, dueRecall: true })).toBe('archived');
  });

  test('a patient with an appointment ahead is booked, even after a missed one', () => {
    const next = new Date('2026-12-20T10:00:00Z');
    expect(patientStatus({ ...patient, nextVisit: next, missed: true })).toBe('booked');
  });

  test('a missed appointment outranks being due for recall', () => {
    expect(patientStatus({ ...patient, missed: true, dueRecall: true })).toBe('missed');
  });

  test('due for recall when last seen long ago with nothing booked', () => {
    expect(patientStatus({ ...patient, dueRecall: true })).toBe('recall');
  });

  test('new when never seen, current when seen recently', () => {
    expect(patientStatus({ ...patient, lastVisit: null })).toBe('new');
    expect(patientStatus(patient)).toBe('current');
  });
});
