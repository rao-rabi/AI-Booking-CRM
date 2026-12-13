import { describe, expect, test, vi } from 'vitest';

import { archivePatient, restorePatient } from './archive-patient';

const deps = (upcoming: boolean, found = true) => ({
  hasUpcoming: vi.fn(async () => upcoming),
  setArchived: vi.fn(async () => found),
});

describe('archiving a patient', () => {
  test('archives a patient with nothing booked', async () => {
    const d = deps(false);
    expect(await archivePatient(d)).toBe('done');
    expect(d.setArchived).toHaveBeenCalledWith(true);
  });

  test('refuses while an appointment is still ahead', async () => {
    const d = deps(true);
    expect(await archivePatient(d)).toBe('has_upcoming');
    expect(d.setArchived).not.toHaveBeenCalled();
  });

  test('reports a patient from another practice as not found', async () => {
    expect(await archivePatient(deps(false, false))).toBe('not_found');
  });

  test('restores an archived patient', async () => {
    const d = deps(false);
    expect(await restorePatient(d)).toBe('done');
    expect(d.setArchived).toHaveBeenCalledWith(false);
  });
});
