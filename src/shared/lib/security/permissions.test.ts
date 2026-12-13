import { describe, expect, test } from 'vitest';

import { can } from './permissions';

describe('can', () => {
  test('gives the clinical team the medical record', () => {
    expect(can('clinician', 'clinical.read')).toBe(true);
    expect(can('nurse', 'clinical.write')).toBe(true);
  });

  test('keeps reception out of medical records and practice settings', () => {
    expect(can('receptionist', 'clinical.read')).toBe(false);
    expect(can('receptionist', 'clinical.write')).toBe(false);
    expect(can('receptionist', 'practice.manage')).toBe(false);
  });

  test('lets only the owner manage the practice', () => {
    expect(can('owner', 'practice.manage')).toBe(true);
    expect(can('clinician', 'practice.manage')).toBe(false);
  });
});
